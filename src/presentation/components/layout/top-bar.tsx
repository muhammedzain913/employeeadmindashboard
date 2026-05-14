"use client";

import { Bell, UserRound } from "lucide-react";
import { useAppStore } from "@/store/use-app-store";

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const user = useAppStore((s) => s.user);
  const pending = useAppStore((s) => s.pendingLeaveCount);

  return (
    <header className="flex flex-col gap-4 border-b border-zinc-200 bg-white/70 px-4 py-4 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/70 lg:flex-row lg:items-center lg:justify-between lg:px-8">
      <div>
        <p className="text-xs uppercase tracking-wide text-indigo-500">Overview</p>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{title}</h1>
        {subtitle ? <p className="text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p> : null}
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-zinc-200 px-3 py-1 text-xs font-semibold text-zinc-600 dark:border-zinc-800 dark:text-zinc-300 sm:flex">
          <Bell className="h-4 w-4" />
          {pending} pending approvals
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 dark:border-zinc-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <UserRound className="h-4 w-4" />
          </div>
          <div className="text-sm">
            <p className="font-semibold text-zinc-900 dark:text-zinc-50">{user?.displayName}</p>
            <p className="text-xs text-zinc-500">{user?.email}</p>
            <p className="text-xs capitalize text-indigo-600 dark:text-indigo-300">
              {user?.roleDescription ?? user?.roleName ?? user?.role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
