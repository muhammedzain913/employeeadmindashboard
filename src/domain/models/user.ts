export type UserRole = "admin" | "manager";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  /** API role label, e.g. ADMIN / MANAGER */
  roleName?: string;
  /** Human-readable role from API */
  roleDescription?: string;
}
