export interface ApiLeaveRequestUserRole {
  id: number;
  name: string;
  description?: string;
}

export interface ApiLeaveRequestUser {
  id: number;
  name: string;
  email: string;
  role?: ApiLeaveRequestUserRole;
}

export interface ApiLeaveRequest {
  id: number;
  userId: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | string;
  adminRemarks: string | null;
  createdAt: string;
  updatedAt: string;
  user?: ApiLeaveRequestUser;
}

export interface ApiLeaveRequestsMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiLeaveRequestsResponse {
  success: boolean;
  message?: string;
  data: ApiLeaveRequest[];
  meta?: ApiLeaveRequestsMeta;
}

