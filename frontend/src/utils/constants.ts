import type { UserRole } from '@/types/auth';
import type { TicketPriority, TicketStatus } from '@/types/ticket';

export const ROLE_HOME_ROUTE: Record<UserRole, string> = {
  STUDENT: '/student',
  STAFF: '/staff',
  DEPARTMENT: '/department',
  ADMIN: '/admin',
  HEAD: '/head',
};

export const ROLE_LABEL: Record<UserRole, string> = {
  STUDENT: 'Student',
  STAFF: 'Staff',
  DEPARTMENT: 'Department',
  ADMIN: 'Admin',
  HEAD: 'Department Head',
};

export const STATUS_LABEL: Record<TicketStatus, string> = {
  PENDING: 'Pending',
  ACKNOWLEDGED: 'Acknowledged',
  IN_PROGRESS: 'In Progress',
  ON_HOLD: 'On Hold',
  ESCALATED: 'Escalated',
  RESOLVED: 'Resolved',
  CANCELLED: 'Cancelled',
};

export const PRIORITY_LABEL: Record<TicketPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

// SLA windows in hours, per the project brief.
export const SLA_HOURS: Record<TicketPriority, number> = {
  CRITICAL: 2,
  HIGH: 6,
  MEDIUM: 24,
  LOW: 72,
};

export const THEME_STORAGE_KEY = 'nexserve_theme';
