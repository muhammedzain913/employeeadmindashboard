"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  FileBarChart,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/domain/models/user";
import { authService } from "@/infrastructure/api/services/auth.service";
import { useAppStore } from "@/store/use-app-store";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "manager"] as UserRole[] },
  { href: "/attendance", label: "Attendance", icon: ClipboardList, roles: ["admin", "manager"] },
  { href: "/approvals", label: "Leave approvals", icon: ShieldCheck, roles: ["admin", "manager"] },
  { href: "/managers/new", label: "Create manager", icon: ShieldCheck, roles: ["admin"] as UserRole[] },
  { href: "/reports", label: "Reports", icon: FileBarChart, roles: ["admin"] as UserRole[] },
];

export function AppSidebar() {
  const pathname = usePathname();
  const role = useAppStore((s) => s.user?.role);
  const pending = useAppStore((s) => s.pendingLeaveCount);
  const clearSession = useAppStore((s) => s.clearSession);
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const filtered = nav.filter((item) => role && item.roles.includes(role));

  async function logout() {
    await authService.logout();
    clearSession();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 lg:hidden dark:border-zinc-800">
        <div>
          <p className="text-xs uppercase tracking-wide text-indigo-500">Employee Admin</p>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Control Center</p>
        </div>
        <button
          type="button"
          className="rounded-lg border border-zinc-200 p-2 dark:border-zinc-700"
          aria-label="Open navigation"
          onClick={() => setOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 min-h-screen flex-col border-r border-zinc-200 bg-white transition-transform lg:static lg:translate-x-0 dark:border-zinc-800 dark:bg-zinc-950",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div>
            <p className="text-xs uppercase tracking-wide text-indigo-500">EMS</p>
            <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Admin</p>
          </div>
          <button
            type="button"
            className="rounded-lg border border-zinc-200 p-2 lg:hidden dark:border-zinc-700"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <nav className="space-y-1 px-3 py-4">
          {filtered.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-200"
                    : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900",
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1">{item.label}</span>
                {item.href === "/approvals" && pending > 0 ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-100">
                    {pending}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-2 px-4 pb-6 pt-4">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          aria-label="Dismiss navigation"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
