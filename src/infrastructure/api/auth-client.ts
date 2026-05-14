import axios from "axios";

/**
 * Backend origin for sign-in (POST /api/auth/login).
 * Prefer NEXT_PUBLIC_AUTH_API_BASE_URL when the dashboard runs on another port than the API.
 * Falls back to NEXT_PUBLIC_API_BASE_URL, then http://localhost:3000.
 */
export function getAuthApiOrigin(): string {
  const auth = process.env.NEXT_PUBLIC_AUTH_API_BASE_URL?.trim();
  if (auth) return auth.replace(/\/$/, "");
  const legacy = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (legacy) return legacy.replace(/\/$/, "");
  return "http://localhost:3000";
}

export const authApiClient = axios.create({
  baseURL: getAuthApiOrigin(),
  timeout: 20_000,
  headers: { "Content-Type": "application/json" },
});

authApiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    const body = err.response?.data as { message?: string; error?: string } | undefined;
    const message =
      body?.message ??
      body?.error ??
      err.message ??
      "Request failed. Please try again.";
    return Promise.reject(new Error(typeof message === "string" ? message : String(message)));
  },
);
