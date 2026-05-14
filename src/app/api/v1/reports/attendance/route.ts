import { NextResponse } from "next/server";
import { seedAttendance } from "@/app/api/v1/_lib/demo-data";

export const dynamic = "force-dynamic";

function parseFilters(url: URL) {
  const dateFrom = url.searchParams.get("dateFrom") ?? undefined;
  const dateTo = url.searchParams.get("dateTo") ?? undefined;
  const status = url.searchParams.get("status") ?? undefined;
  const employeeId = url.searchParams.get("employeeId") ?? undefined;
  return { dateFrom, dateTo, status, employeeId };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const { dateFrom, dateTo, status, employeeId } = parseFilters(url);

  let rows = [...seedAttendance];
  if (dateFrom) rows = rows.filter((r) => r.date >= dateFrom);
  if (dateTo) rows = rows.filter((r) => r.date <= dateTo);
  if (status) rows = rows.filter((r) => r.status === status);
  if (employeeId) rows = rows.filter((r) => r.employeeId === employeeId);

  const columns = [
    { key: "employeeId", label: "Employee ID" },
    { key: "employeeName", label: "Name" },
    { key: "date", label: "Date" },
    { key: "status", label: "Status" },
    { key: "checkIn", label: "Check-in" },
    { key: "checkOut", label: "Check-out" },
    { key: "department", label: "Department" },
  ];

  return NextResponse.json({
    columns,
    rows: rows.map((r) => ({
      employeeId: r.employeeId,
      employeeName: r.employeeName,
      date: r.date,
      status: r.status,
      checkIn: r.checkIn ?? "—",
      checkOut: r.checkOut ?? "—",
      department: r.department ?? "—",
    })),
  });
}
