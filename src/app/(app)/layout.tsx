import { DashboardShell } from "@/presentation/components/layout/dashboard-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
