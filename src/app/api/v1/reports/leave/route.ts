import { NextResponse } from "next/server";
import { pendingLeaves } from "@/app/api/v1/_lib/demo-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const dateFrom = url.searchParams.get("dateFrom") ?? undefined;
  const dateTo = url.searchParams.get("dateTo") ?? undefined;
  const status = url.searchParams.get("status") ?? undefined;
  const employeeId = url.searchParams.get("employeeId") ?? undefined;

  const approvedSeed = [
    {
      id: "lv-201",
      employeeId: "EMP-1002",
      employeeName: "Marcus Lee",
      type: "Annual",
      startDate: "2026-04-12",
      endDate: "2026-04-16",
      days: 5,
      status: "approved",
    },
    {
      id: "lv-202",
      employeeId: "EMP-1005",
      employeeName: "Ethan Brooks",
      type: "Sick",
      startDate: "2026-04-28",
      endDate: "2026-04-29",
      days: 2,
      status: "approved",
    },
  ];

  let rows = [...approvedSeed, ...pendingLeaves.map((l) => ({ ...l }))];

  const inRange = (start: string, end: string) => {
    if (dateFrom && end < dateFrom) return false;
    if (dateTo && start > dateTo) return false;
    return true;
  };

  rows = rows.filter((r) => inRange(r.startDate, r.endDate));
  if (status) rows = rows.filter((r) => r.status === status);
  if (employeeId) rows = rows.filter((r) => r.employeeId === employeeId);

  const columns = [
    { key: "employeeId", label: "Employee ID" },
    { key: "employeeName", label: "Name" },
    { key: "type", label: "Type" },
    { key: "startDate", label: "Start" },
    { key: "endDate", label: "End" },
    { key: "days", label: "Days" },
    { key: "status", label: "Status" },
  ];

  return NextResponse.json({
    columns,
    rows: rows.map((r) => ({
      employeeId: r.employeeId,
      employeeName: r.employeeName,
      type: r.type,
      startDate: r.startDate,
      endDate: r.endDate,
      days: r.days,
      status: r.status,
    })),
  });
}
