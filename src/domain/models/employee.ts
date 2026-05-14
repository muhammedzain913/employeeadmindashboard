export type EmployeeStatus = "ACTIVE" | "INACTIVE" | "TERMINATED";

export interface EmployeeRole {
  id: number;
  name: string;
  description?: string;
}

export interface EmployeeUser {
  id: number;
  email: string;
  name: string;
  roleId: number;
  role?: EmployeeRole;
}

export interface Employee {
  id: number;
  userId: number;
  employeeCode: string;
  phone?: string;
  department?: string;
  jobTitle?: string;
  hireDate?: string;
  status: EmployeeStatus | string;
  leaveAllocationDays?: number;
  createdAt?: string;
  updatedAt?: string;
  user?: EmployeeUser;
}

export interface EmployeesMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EmployeesResponse {
  success: boolean;
  message?: string;
  data: Employee[];
  meta?: EmployeesMeta;
}

export interface CreateEmployeeRequest {
  email: string;
  password: string;
  name: string;
  roleId: number;
  employeeCode: string;
  phone?: string;
  department?: string;
  jobTitle?: string;
  hireDate?: string;
}

export interface CreateEmployeeResponse {
  success: boolean;
  message?: string;
  data: {
    id: number;
    email: string;
    name: string;
    roleId: number;
    employeeCode: string;
    phone?: string;
    department?: string;
    jobTitle?: string;
    hireDate?: string;
    createdAt?: string;
    updatedAt?: string;
  };
}

