import type { ListFilters, PaginationParams } from "@/domain/models/pagination";
import { apiClient } from "@/infrastructure/api/client";
import { buildListQuery } from "@/infrastructure/api/query";

export interface ReportRow {
  [key: string]: string | number | undefined;
}

export const reportsService = {
  async attendanceReport(
    filters: PaginationParams & ListFilters,
  ): Promise<{ columns: { key: string; label: string }[]; rows: ReportRow[] }> {
    const { data } = await apiClient.get(`/reports/attendance${buildListQuery(filters)}`);
    return data as { columns: { key: string; label: string }[]; rows: ReportRow[] };
  },

  async leaveReport(
    filters: PaginationParams & ListFilters,
  ): Promise<{ columns: { key: string; label: string }[]; rows: ReportRow[] }> {
    const { data } = await apiClient.get(`/reports/leave${buildListQuery(filters)}`);
    return data as { columns: { key: string; label: string }[]; rows: ReportRow[] };
  },
};
