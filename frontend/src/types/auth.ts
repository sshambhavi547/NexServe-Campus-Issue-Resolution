export type UserRole = 'STUDENT' | 'STAFF' | 'DEPARTMENT' | 'ADMIN' | 'HEAD';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId?: string;
  avatarUrl?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: Extract<UserRole, 'STUDENT' | 'STAFF'>;
  departmentId?: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: AuthUser;
}

export interface DecodedToken {
  sub: string;
  role: UserRole;
  exp: number;
  iat: number;
}
