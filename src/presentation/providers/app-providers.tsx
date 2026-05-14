"use client";

import { useEffect } from "react";
import { Toaster } from "sonner";
import { syncSessionCookie } from "@/lib/session-cookie";
import { useAppStore } from "@/store/use-app-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const unsub = useAppStore.persist.onFinishHydration((state) => {
      if (state?.accessToken && state?.user) {
        void syncSessionCookie(state.user);
      }
    });
    return unsub;
  }, []);

  return (
    <>
      {children}
      <Toaster richColors closeButton position="top-right" />
    </>
  );
}
