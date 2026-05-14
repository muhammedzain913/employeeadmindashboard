import type { ListFilters, PaginationParams } from "@/domain/models/pagination";

export type PaginationFilterQuery = PaginationParams & ListFilters & {
  /** When true, API returns rows grouped for employee-wise summaries */
  employeeWise?: boolean;
};

export function buildListQuery(params: PaginationFilterQuery): string {
  const search = new URLSearchParams();

  if (params.page != null) search.set("page", String(params.page));
  if (params.pageSize != null) search.set("pageSize", String(params.pageSize));
  if (params.dateFrom) search.set("dateFrom", params.dateFrom);
  if (params.dateTo) search.set("dateTo", params.dateTo);
  if (params.status) search.set("status", params.status);
  if (params.employeeId) search.set("employeeId", params.employeeId);
  if (params.employeeWise) search.set("employeeWise", "true");

  const qs = search.toString();
  return qs ? `?${qs}` : "";
}
