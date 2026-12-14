import type { UserRole } from './auth';

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId?: string;
  departmentName?: string;
  active: boolean;
  createdAt: string;
}

export interface UpdateUserRequest {
  name?: string;
  role?: UserRole;
  departmentId?: string;
  active?: boolean;
}
