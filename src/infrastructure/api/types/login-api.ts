/** Shape returned by the Node auth API (POST /api/auth/login). */
export interface ApiAuthRole {
  id: number;
  name: string;
  description?: string;
}

export interface ApiAuthUser {
  id: number;
  email: string;
  name: string;
  role: ApiAuthRole;
}

export interface ApiLoginResponse {
  success: boolean;
  message?: string;
  data?: {
    token: string;
    user: ApiAuthUser;
  };
}
