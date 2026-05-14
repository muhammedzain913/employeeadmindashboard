export type AttendanceStatus = "present" | "absent" | "late" | "half_day";

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: AttendanceStatus;
  department?: string;
}
