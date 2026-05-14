import type { AttendanceRecord } from "@/domain/models/attendance";
import type { PaginatedResponse } from "@/domain/models/pagination";
import { apiClient } from "@/infrastructure/api/client";
import type { ApiAttendanceResponse, ApiAttendanceRow } from "@/infrastructure/api/types/attendance-api";

export const attendanceService = {
  async list(params: {
    page: number;
    limit: number;
    dateFrom?: string;
    dateTo?: string;
    employeeId?: string;
  }): Promise<PaginatedResponse<AttendanceRecord>> {
    const search = new URLSearchParams();
    search.set("page", String(params.page));
    search.set("limit", String(params.limit));
    if (params.dateFrom) search.set("from", params.dateFrom);
    if (params.dateTo) search.set("to", params.dateTo);
    if (params.employeeId) search.set("employeeId", params.employeeId);

    const { data } = await apiClient.get<ApiAttendanceResponse>(
      `/api/proxy/attendance?${search.toString()}`,
      { baseURL: "" },
    );

    const items = (data.data ?? []).map(mapApiAttendanceToUi);

    return {
      items,
      total: data.meta?.total ?? items.length,
      page: data.meta?.page ?? params.page,
      pageSize: data.meta?.limit ?? params.limit,
    };
  },
};

function toDateOnly(iso: string | null | undefined) {
  if (!iso) return "—";
  return iso.slice(0, 10);
}

function toTime(iso: string | null | undefined) {
  if (!iso) return undefined;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function mapApiAttendanceToUi(r: ApiAttendanceRow): AttendanceRecord {
  const checkInTime = toTime(r.checkIn);
  const checkOutTime = toTime(r.checkOut);
  const date = toDateOnly(r.checkIn ?? r.createdAt);

  return {
    id: String(r.id),
    employeeId: `USR-${r.userId}`,
    employeeName: r.user?.name ?? `User ${r.userId}`,
    date,
    checkIn: checkInTime,
    checkOut: checkOutTime,
    status: r.checkIn ? "present" : "absent",
    department: "—",
  };
}
