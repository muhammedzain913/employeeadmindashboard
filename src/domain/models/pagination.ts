export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface ListFilters {
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  employeeId?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
