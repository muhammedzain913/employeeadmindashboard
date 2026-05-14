"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { AttendanceRecord } from "@/domain/models/attendance";
import { attendanceService } from "@/infrastructure/api/services/attendance.service";
import { DataTable, type DataTableColumn } from "@/presentation/components/data-table/data-table";
import { PaginationBar } from "@/presentation/components/data-table/pagination-bar";
import { TopBar } from "@/presentation/components/layout/top-bar";

export default function AttendancePage() {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [rows, setRows] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [employeeId, setEmployeeId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await attendanceService.list({
        page,
        limit,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        employeeId: employeeId || undefined,
      });
      setRows(res.items);
      setTotal(res.total);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to load attendance");
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, dateFrom, dateTo, employeeId]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const columns: DataTableColumn<AttendanceRecord>[] = useMemo(
    () => [
      { id: "employee", header: "Employee", cell: (r) => r.employeeName },
      { id: "empId", header: "Employee ID", cell: (r) => r.employeeId },
      { id: "date", header: "Date", cell: (r) => r.date },
      { id: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
      { id: "checkIn", header: "Check-in", cell: (r) => r.checkIn ?? "—" },
      { id: "checkOut", header: "Check-out", cell: (r) => r.checkOut ?? "—" },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <TopBar
        title="Attendance"
        subtitle="Monitor daily attendance with filters and employee-wise rollups."
      />

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            From
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setPage(1);
                setDateFrom(e.target.value);
              }}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            To
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setPage(1);
                setDateTo(e.target.value);
              }}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            User ID
            <input
              placeholder="2"
              value={employeeId}
              onChange={(e) => {
                setPage(1);
                setEmployeeId(e.target.value);
              }}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-zinc-500">Filters apply to `GET /api/attendance`.</div>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
          >
            Refresh
          </button>
        </div>
      </section>

      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        isLoading={loading}
        footer={
          <PaginationBar
            page={page}
            pageSize={limit}
            total={total}
            onPageChange={setPage}
            isLoading={loading}
          />
        }
      />
    </div>
  );
}

function StatusPill({ status }: { status: AttendanceRecord["status"] }) {
  const map: Record<AttendanceRecord["status"], string> = {
    present: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-100",
    absent: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-100",
    late: "bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-50",
    half_day: "bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-50",
  };
  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold capitalize ${map[status]}`}>
      {status.replace("_", " ")}
    </span>
  );
}
