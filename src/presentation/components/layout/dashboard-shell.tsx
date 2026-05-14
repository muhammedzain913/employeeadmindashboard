"use client";

import { Suspense } from "react";
import { AppSidebar } from "@/presentation/components/layout/app-sidebar";
import { RouteNoticeBridge } from "@/presentation/components/route-notice-bridge";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 lg:flex-row dark:bg-zinc-950 dark:text-zinc-50">
      <AppSidebar />
      <div className="flex flex-1 flex-col lg:pl-0">
        <Suspense fallback={null}>
          <RouteNoticeBridge />
        </Suspense>
        <main className="flex-1 space-y-6 px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
