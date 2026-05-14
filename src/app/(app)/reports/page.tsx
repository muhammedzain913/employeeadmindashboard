"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { reportsService } from "@/infrastructure/api/services/reports.service";
import { DataTable, type DataTableColumn } from "@/presentation/components/data-table/data-table";
import { TopBar } from "@/presentation/components/layout/top-bar";
import { exportCsv } from "@/lib/export-csv";

type Tab = "attendance" | "leave";

export default function ReportsPage() {
  const [tab, setTab] = useState<Tab>("attendance");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [status, setStatus] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [columns, setColumns] = useState<{ key: string; label: string }[]>([]);
  const [rows, setRows] = useState<Record<string, string | number | undefined>[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const filters = {
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        status: status || undefined,
        employeeId: employeeId || undefined,
      };
      const data =
        tab === "attendance"
          ? await reportsService.attendanceReport(filters)
          : await reportsService.leaveReport(filters);
      setColumns(data.columns);
      setRows(data.rows);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to load report");
    } finally {
      setLoading(false);
    }
  }, [tab, dateFrom, dateTo, status, employeeId]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const tableColumns: DataTableColumn<Record<string, string | number | undefined>>[] = useMemo(
    () =>
      columns.map((col) => ({
        id: col.key,
        header: col.label,
        cell: (row) => <span>{row[col.key] ?? "—"}</span>,
      })),
    [columns],
  );

  function handleExport() {
    if (!columns.length || !rows.length) {
      toast.error("Nothing to export yet.");
      return;
    }
    const name = tab === "attendance" ? "attendance-report.csv" : "leave-report.csv";
    exportCsv(name, columns, rows);
    toast.success("Report exported");
  }

  return (
    <div className="space-y-6">
      <TopBar title="Reports" subtitle="Preview attendance and leave data, then export to CSV." />

      <div className="flex flex-wrap gap-2 rounded-2xl border border-zinc-200 bg-white p-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        {(
          [
            { id: "attendance" as const, label: "Attendance report" },
            { id: "leave" as const, label: "Leave report" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === item.id
                ? "bg-indigo-600 text-white shadow"
                : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            From
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            To
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Status
            <input
              placeholder={tab === "attendance" ? "present / absent..." : "pending / approved..."}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Employee ID
            <input
              placeholder="EMP-1001"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Apply filters
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-900"
          >
            Export CSV
          </button>
        </div>
      </section>

      <DataTable
        columns={tableColumns}
        data={rows}
        getRowId={(_, index) => String(index)}
        isLoading={loading}
        emptyLabel="No rows match the selected filters."
      />
    </div>
  );
}
