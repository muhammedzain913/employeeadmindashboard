import axios from "axios";
import { useAppStore } from "@/store/use-app-store";

const trimmedBase =
  process.env.NEXT_PUBLIC_API_DATA_BASE_URL?.replace(/\/$/, "") ??
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  "";

export const apiClient = axios.create({
  baseURL: trimmedBase || "/api/v1",
  timeout: 20_000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = useAppStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message ??
      err.message ??
      "Request failed. Please try again.";
    return Promise.reject(new Error(typeof message === "string" ? message : String(message)));
  },
);
