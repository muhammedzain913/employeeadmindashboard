export interface AttendanceTrendPoint {
  date: string;
  present: number;
  absent: number;
}

export interface LeaveTypeSlice {
  type: string;
  count: number;
}


export interface DashboardSummary {
  totalEmployees: number;
  activeToday: number;
  onLeave: number;
  absentToday: number;
  attendanceTrend: AttendanceTrendPoint[];
  leaveByType: LeaveTypeSlice[];
}

export interface ActivityItem {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
}
