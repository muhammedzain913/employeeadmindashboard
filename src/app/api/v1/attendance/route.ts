import { NextResponse } from "next/server";
import { seedAttendance } from "@/app/api/v1/_lib/demo-data";
import type { AttendanceRecord } from "@/domain/models/attendance";

export const dynamic = "force-dynamic";

function parseParams(url: URL) {
  const page = Math.max(1, Number(url.searchParams.get("page") ?? "1"));
  const pageSize = Math.min(50, Math.max(5, Number(url.searchParams.get("pageSize") ?? "10")));
  const dateFrom = url.searchParams.get("dateFrom") ?? undefined;
  const dateTo = url.searchParams.get("dateTo") ?? undefined;
  const status = url.searchParams.get("status") ?? undefined;
  const employeeId = url.searchParams.get("employeeId") ?? undefined;
  const employeeWise = url.searchParams.get("employeeWise") === "true";
  return { page, pageSize, dateFrom, dateTo, status, employeeId, employeeWise };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const { page, pageSize, dateFrom, dateTo, status, employeeId, employeeWise } = parseParams(url);

  let base = [...seedAttendance];

  if (dateFrom) base = base.filter((r) => r.date >= dateFrom);
  if (dateTo) base = base.filter((r) => r.date <= dateTo);
  if (status) base = base.filter((r) => r.status === status);
  if (employeeId) base = base.filter((r) => r.employeeId === employeeId);

  let rows: AttendanceRecord[];

  if (employeeWise) {
    const grouped = new Map<
      string,
      {
        employeeId: string;
        employeeName: string;
        department?: string;
        present: number;
        absent: number;
        late: number;
        half: number;
      }
    >();

    for (const r of base) {
      const current = grouped.get(r.employeeId);
      const bucket = current ?? {
        employeeId: r.employeeId,
        employeeName: r.employeeName,
        department: r.department,
        present: 0,
        absent: 0,
        late: 0,
        half: 0,
      };

      if (r.status === "present") bucket.present += 1;
      else if (r.status === "absent") bucket.absent += 1;
      else if (r.status === "late") bucket.late += 1;
      else if (r.status === "half_day") bucket.half += 1;

      grouped.set(r.employeeId, bucket);
    }

    rows = Array.from(grouped.values()).map((g) => ({
      id: `wise-${g.employeeId}`,
      employeeId: g.employeeId,
      employeeName: g.employeeName,
      date: "—",
      checkIn: `Present ${g.present + g.half * 0.5}`,
      checkOut: `Late ${g.late}`,
      status: g.absent > g.present + g.half * 0.5 + g.late ? "absent" : "present",
      department: g.department,
    }));
  } else {
    rows = base;
  }

  const total = rows.length;
  const start = (page - 1) * pageSize;
  const items = rows.slice(start, start + pageSize);

  return NextResponse.json({ items, total, page, pageSize });
}
