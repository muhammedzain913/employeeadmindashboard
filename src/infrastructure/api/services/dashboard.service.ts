import type { ActivityItem, DashboardSummary } from "@/domain/models/dashboard";
import { apiClient } from "@/infrastructure/api/client";

export const dashboardService = {
  async getSummary(): Promise<DashboardSummary> {
    const { data } = await apiClient.get<DashboardSummary>("/dashboard/summary");
    return data;
  },

  async getRecentActivities(limit = 8): Promise<ActivityItem[]> {
    const { data } = await apiClient.get<{ items: ActivityItem[] }>(
      `/dashboard/activities${limit ? `?limit=${limit}` : ""}`,
    );
    return data.items;
  },
};
