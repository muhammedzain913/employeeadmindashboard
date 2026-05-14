import type { LeaveRequest, LeaveStatus } from "@/domain/models/leave";
import { apiClient } from "@/infrastructure/api/client";
import type {
  ApiLeaveRequestsResponse,
  ApiLeaveRequest,
} from "@/infrastructure/api/types/leave-requests-api";

export const leaveService = {
  async listPending(params: { page: number; limit: number }) {
    const search = new URLSearchParams();
    search.set("status", "PENDING");
    search.set("page", String(params.page));
    search.set("limit", String(params.limit));

    const { data } = await apiClient.get<ApiLeaveRequestsResponse>(
      `/api/proxy/leaves/requests?${search.toString()}`,
      { baseURL: "" },
    );

    const items = (data.data ?? []).map(mapApiLeaveToUi);

    return {
      items,
      total: data.meta?.total ?? items.length,
      page: data.meta?.page ?? params.page,
      limit: data.meta?.limit ?? params.limit,
      totalPages: data.meta?.totalPages ?? 1,
    };
  },

  async decide(
    id: string,
    payload: { action: "approve" | "reject"; remarks?: string },
  ): Promise<{ ok: boolean }> {
    // NOTE: backend endpoint wasn't provided; this is a best-effort mapping.
    // Common convention: PATCH /api/leaves/requests/:id with { status, adminRemarks }.
    const status = payload.action === "approve" ? "APPROVED" : "REJECTED";
    await apiClient.patch(
      `/api/leaves/requests/${encodeURIComponent(id)}`,
      { status, adminRemarks: payload.remarks ?? null },
      { baseURL: "" },
    );
    return { ok: true };
  },
};

function toDateOnly(iso: string) {
  // YYYY-MM-DD from ISO
  return iso?.slice(0, 10) || "—";
}

function diffDaysInclusive(startIso: string, endIso: string) {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  const ms = Math.max(0, end - start);
  return Math.floor(ms / 86400000) + 1;
}

function mapStatus(s: ApiLeaveRequest["status"]): LeaveStatus {
  const v = String(s).toUpperCase();
  if (v === "APPROVED") return "approved";
  if (v === "REJECTED") return "rejected";
  return "pending";
}

function mapApiLeaveToUi(r: ApiLeaveRequest): LeaveRequest {
  return {
    id: String(r.id),
    employeeId: String(r.userId),
    employeeName: r.user?.name ?? `User ${r.userId}`,
    type: r.reason || "Leave",
    startDate: toDateOnly(r.startDate),
    endDate: toDateOnly(r.endDate),
    days: diffDaysInclusive(r.startDate, r.endDate),
    reason: r.reason,
    status: mapStatus(r.status),
    submittedAt: r.createdAt,
  };
}
