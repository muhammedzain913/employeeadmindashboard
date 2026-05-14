import type { CreateEmployeeRequest, CreateEmployeeResponse, EmployeesResponse } from "@/domain/models/employee";
import { apiClient } from "@/infrastructure/api/client";

export const employeesService = {
  async list(params?: { page?: number; limit?: number }) {
    const search = new URLSearchParams();
    if (params?.page != null) search.set("page", String(params.page));
    if (params?.limit != null) search.set("limit", String(params.limit));
    const qs = search.toString();

    // Always go through Next.js proxy (same-origin) to avoid CORS.
    // Do NOT use apiClient baseURL here (it prepends /api/v1 or a backend origin).
    const { data } = await apiClient.get<EmployeesResponse>(
      `/api/proxy/employees${qs ? `?${qs}` : ""}`,
      { baseURL: "" },
    );
    return data;
  },

  async create(payload: CreateEmployeeRequest) {
    // Always go through Next.js proxy (same-origin) to avoid CORS.
    const { data } = await apiClient.post<CreateEmployeeResponse>(`/api/proxy/employees`, payload, {
      baseURL: "",
    });
    return data;
  },
};

