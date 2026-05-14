export interface ApiAttendanceUserRole {
  id: number;
  name: string;
  description?: string;
}

export interface ApiAttendanceUser {
  id: number;
  name: string;
  email: string;
  role?: ApiAttendanceUserRole;
}

export interface ApiAttendanceRow {
  id: number;
  userId: number;
  checkIn: string | null;
  checkOut: string | null;
  latitude?: number | null;
  longitude?: number | null;
  createdAt: string;
  updatedAt: string;
  user?: ApiAttendanceUser;
}

export interface ApiAttendanceMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  dateRange?: { from: string; to: string };
}

export interface ApiAttendanceResponse {
  success: boolean;
  message?: string;
  data: ApiAttendanceRow[];
  meta?: ApiAttendanceMeta;
}

