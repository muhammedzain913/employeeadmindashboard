import type { AttendanceRecord } from "@/domain/models/attendance";
import type { ActivityItem, DashboardSummary } from "@/domain/models/dashboard";
import type { LeaveRequest } from "@/domain/models/leave";

function iso(d: Date) {
  return d.toISOString();
}

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

const today = new Date();

export const seedDashboardSummary: DashboardSummary = {
  totalEmployees: 128,
  activeToday: 102,
  onLeave: 11,
  absentToday: 15,
  attendanceTrend: Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    return {
      date: dayKey(d),
      present: 88 + i * 2,
      absent: 18 - i,
    };
  }),
  leaveByType: [
    { type: "Annual", count: 42 },
    { type: "Sick", count: 18 },
    { type: "Unpaid", count: 6 },
  ],
};

export const seedActivities: ActivityItem[] = [
  {
    id: "a1",
    at: iso(new Date(today.getTime() - 1000 * 60 * 12)),
    actor: "Priya Shah",
    action: "approved leave",
    target: "Marcus Lee",
  },
  {
    id: "a2",
    at: iso(new Date(today.getTime() - 1000 * 60 * 45)),
    actor: "System",
    action: "marked attendance import complete",
    target: "Finance",
  },
  {
    id: "a3",
    at: iso(new Date(today.getTime() - 1000 * 60 * 120)),
    actor: "Daniel Ortiz",
    action: "rejected leave",
    target: "Ava Chen",
  },
  {
    id: "a4",
    at: iso(new Date(today.getTime() - 1000 * 60 * 200)),
    actor: "HR Bot",
    action: "reminder sent",
    target: "Pending timesheets",
  },
];

export const seedAttendance: AttendanceRecord[] = Array.from({ length: 48 }).map((_, i) => {
  const d = new Date(today);
  d.setDate(d.getDate() - (i % 14));
  const statuses: AttendanceRecord["status"][] = ["present", "late", "absent", "half_day"];
  const status = statuses[i % statuses.length];
  return {
    id: `att-${i + 1}`,
    employeeId: `EMP-${1000 + (i % 8)}`,
    employeeName: ["Ava Chen", "Marcus Lee", "Noah Patel", "Mia Rossi", "Ethan Brooks", "Zara Khan", "Liam Wu", "Elena Silva"][i % 8]!,
    date: dayKey(d),
    checkIn: status === "absent" ? undefined : "08:5" + (i % 9),
    checkOut: status === "absent" ? undefined : "17:1" + (i % 9),
    status,
    department: ["Engineering", "Sales", "HR", "Finance"][i % 4],
  };
});

export const pendingLeaves: LeaveRequest[] = [
  {
    id: "lv-101",
    employeeId: "EMP-1001",
    employeeName: "Ava Chen",
    type: "Annual",
    startDate: dayKey(new Date(today.getTime() + 86400000 * 2)),
    endDate: dayKey(new Date(today.getTime() + 86400000 * 4)),
    days: 3,
    reason: "Family travel",
    status: "pending",
    submittedAt: iso(new Date(today.getTime() - 86400000)),
  },
  {
    id: "lv-102",
    employeeId: "EMP-1004",
    employeeName: "Mia Rossi",
    type: "Sick",
    startDate: dayKey(today),
    endDate: dayKey(today),
    days: 1,
    reason: "Medical appointment",
    status: "pending",
    submittedAt: iso(new Date(today.getTime() - 1000 * 60 * 90)),
  },
  {
    id: "lv-103",
    employeeId: "EMP-1006",
    employeeName: "Zara Khan",
    type: "Annual",
    startDate: dayKey(new Date(today.getTime() + 86400000 * 7)),
    endDate: dayKey(new Date(today.getTime() + 86400000 * 10)),
    days: 4,
    reason: "Wedding",
    status: "pending",
    submittedAt: iso(new Date(today.getTime() - 1000 * 60 * 200)),
  },
];
