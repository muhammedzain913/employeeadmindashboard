import type { AuthUser, UserRole } from "@/domain/models/user";
import { authApiClient } from "@/infrastructure/api/auth-client";
import { apiClient } from "@/infrastructure/api/client";
import type { ApiLoginResponse } from "@/infrastructure/api/types/login-api";
import { clearSessionCookie, syncSessionCookie } from "@/lib/session-cookie";
import { useAppStore } from "@/store/use-app-store";

export interface SessionPayload {
  user: AuthUser;
  accessToken: string;
  pendingLeaveCount: number;
}

export interface CreateManagerRequest {
  email: string;
  password: string;
  name: string;
}

export interface CreateManagerResponse {
  success: boolean;
  message?: string;
  data?: unknown;
}

function mapApiRoleToApp(name: string | undefined): UserRole {
  const n = (name ?? "").toUpperCase();
  if (n === "ADMIN" || n === "ADMINISTRATOR" || n === "SUPER_ADMIN") return "admin";
  if (n === "MANAGER" || n === "HR_MANAGER") return "manager";
  return "manager";
}

function mapApiUserToAuthUser(apiUser: NonNullable<ApiLoginResponse["data"]>["user"]): AuthUser {
  return {
    id: String(apiUser.id),
    email: apiUser.email,
    displayName: apiUser.name?.trim() || apiUser.email,
    role: mapApiRoleToApp(apiUser.role?.name),
    roleName: apiUser.role?.name,
    roleDescription: apiUser.role?.description,
  };
}

export const authService = {
  /**
   * Real login: POST {authOrigin}/api/auth/login (see NEXT_PUBLIC_AUTH_API_BASE_URL).
   */
  async loginWithCredentials(email: string, password: string): Promise<SessionPayload> {
    const { data } = await authApiClient.post<ApiLoginResponse>("/api/auth/login", {
      email: email.trim(),
      password,
    });

    if (!data.success || !data.data?.token || !data.data?.user) {
      throw new Error(data.message ?? "Login failed");
    }

    const user = mapApiUserToAuthUser(data.data.user);
    const accessToken = data.data.token;

    useAppStore.getState().setSession({
      user,
      accessToken,
      pendingLeaveCount: 0,
    });

    await syncSessionCookie(user);

    return {
      user,
      accessToken,
      pendingLeaveCount: useAppStore.getState().pendingLeaveCount,
    };
  },

  /** Current client session from persisted store (no extra round-trip). */
  sessionFromStore(): SessionPayload | null {
    const { accessToken, user, pendingLeaveCount } = useAppStore.getState();
    if (accessToken && user) {
      return { user, accessToken, pendingLeaveCount };
    }
    return null;
  },

  async logout(): Promise<void> {
    const token = useAppStore.getState().accessToken;
    if (token) {
      try {
        await authApiClient.post(
          "/api/auth/logout",
          {},
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } catch {
        /* ignore if backend has no logout */
      }
    }
    await clearSessionCookie();
    useAppStore.getState().clearSession();
  },

  async createManager(payload: CreateManagerRequest): Promise<CreateManagerResponse> {
    // Must be invoked by an ADMIN (enforced by backend).
    // Go through same-origin proxy to forward Authorization header.
    const { data } = await apiClient.post<CreateManagerResponse>(
      "/api/proxy/auth/register",
      { email: payload.email.trim(), password: payload.password, name: payload.name.trim(), roleId: 2 },
      { baseURL: "" },
    );
    return data;
  },
};
