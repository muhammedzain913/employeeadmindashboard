"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/presentation/components/layout/top-bar";
import { employeesService } from "@/infrastructure/api/services/employees.service";
import type { Employee } from "@/domain/models/employee";
import { DataTable, type DataTableColumn } from "@/presentation/components/data-table/data-table";
import { PaginationBar } from "@/presentation/components/data-table/pagination-bar";
import { toast } from "sonner";
import { useAppStore } from "@/store/use-app-store";

export default function DashboardPage() {
  const role = useAppStore((s) => s.user?.role);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeesTotal, setEmployeesTotal] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const empRes = await employeesService.list({ page, limit });
      setEmployees(empRes.data ?? []);
      setEmployeesTotal(empRes.meta?.total ?? empRes.data?.length ?? 0);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to load employees";
      toast.error(msg);
      setEmployees([]);
      setEmployeesTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const statCards = useMemo(() => {
    if (employeesTotal == null) return [];
    const activeCount = employees.filter((e) => String(e.status).toUpperCase() === "ACTIVE").length;
    return [
      { label: "Total employees", value: employeesTotal, hint: "Headcount" },
      { label: "Active", value: activeCount, hint: "Status: ACTIVE" },
      // { label: "Not active", value: inactiveCount, hint: "Inactive/terminated" },
      // { label: "This page", value: employees.length, hint: "Loaded rows" },
    ];
  }, [employees, employeesTotal]);

  const columns: DataTableColumn<Employee>[] = useMemo(
    () => [
      { id: "name", header: "Name", cell: (e) => e.user?.name ?? "—" },
      { id: "email", header: "Email", cell: (e) => e.user?.email ?? "—" },
      { id: "code", header: "Employee Code", cell: (e) => e.employeeCode ?? "—" },
      { id: "dept", header: "Department", cell: (e) => e.department ?? "—" },
      { id: "title", header: "Job Title", cell: (e) => e.jobTitle ?? "—" },
      { id: "status", header: "Status", cell: (e) => <StatusPill status={String(e.status)} /> },
      { id: "hire", header: "Hire Date", cell: (e) => (e.hireDate ? new Date(e.hireDate).toLocaleDateString() : "—") },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <TopBar title="Dashboard" subtitle="Operational snapshot across your workforce." />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={`sk-${i}`}
                className="h-28 animate-pulse rounded-2xl bg-zinc-200/80 dark:bg-zinc-800/80"
              />
            ))
          : statCards.map((card) => (
              <article
                key={card.label}
                className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
              >
                <p className="text-xs uppercase tracking-wide text-zinc-500">{card.hint}</p>
                <p className="mt-2 text-3xl font-semibold text-zinc-900 dark:text-zinc-50">{card.value}</p>
                <p className="text-sm text-zinc-600 dark:text-zinc-300">{card.label}</p>
              </article>
            ))}
      </section>

      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Employees</p>
            <p className="text-xs text-zinc-500">Fetched from `GET /api/employees`</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {role === "admin" || role === "manager" ? (
              <Link
                href="/employees/new"
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-900"
              >
                Add employee
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => void load()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
            >
              Refresh
            </button>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={employees}
          getRowId={(e, index) => String(e.id ?? index)}
          isLoading={loading}
          emptyLabel="No employees found."
          footer={
            <PaginationBar
              page={page}
              pageSize={limit}
              total={employeesTotal ?? 0}
              onPageChange={setPage}
              isLoading={loading}
            />
          }
        />
      </section>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const key = status.toUpperCase();
  const cls =
    key === "ACTIVE"
      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-100"
      : key === "INACTIVE"
        ? "bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100"
        : "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-100";
  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${cls}`}>
      {key}
    </span>
  );
}
