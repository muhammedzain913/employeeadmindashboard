import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "@/domain/models/user";

export interface AppSession {
  user: AuthUser | null;
  accessToken: string | null;
  pendingLeaveCount: number;
}

interface AppState extends AppSession {
  setSession: (payload: Partial<AppSession>) => void;
  setPendingLeaveCount: (n: number) => void;
  clearSession: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      pendingLeaveCount: 0,
      setSession: (payload) =>
        set((state) => ({
          ...state,
          ...payload,
        })),
      setPendingLeaveCount: (n) => set({ pendingLeaveCount: n }),
      clearSession: () => set({ user: null, accessToken: null, pendingLeaveCount: 0 }),
    }),
    {
      name: "employee-admin-session",
      partialize: (s) => ({
        user: s.user,
        accessToken: s.accessToken,
        pendingLeaveCount: s.pendingLeaveCount,
      }),
    },
  ),
);
