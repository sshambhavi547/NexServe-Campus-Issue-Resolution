import type { UserRole } from '@/types/auth';

export interface NavItem {
  label: string;
  path: string;
  icon: 'dashboard' | 'ticket' | 'plus' | 'chart' | 'users' | 'building' | 'map' | 'settings' | 'alert' | 'profile';
}

export const NAV_ITEMS_BY_ROLE: Record<UserRole, NavItem[]> = {
  STUDENT: [
    { label: 'Dashboard', path: '/student', icon: 'dashboard' },
    { label: 'Report an issue', path: '/student/new', icon: 'plus' },
    { label: 'My tickets', path: '/student/tickets', icon: 'ticket' },
    { label: 'Campus map', path: '/student/map', icon: 'map' },
    { label: 'Profile', path: '/student/profile', icon: 'profile' },
  ],
  STAFF: [
    { label: 'Dashboard', path: '/staff', icon: 'dashboard' },
    { label: 'Assigned tickets', path: '/staff/tickets', icon: 'ticket' },
    { label: 'Profile', path: '/staff/profile', icon: 'profile' },
  ],
  DEPARTMENT: [
    { label: 'Dashboard', path: '/department', icon: 'dashboard' },
    { label: 'Department tickets', path: '/department/tickets', icon: 'ticket' },
    { label: 'Assign tickets', path: '/department/assign', icon: 'plus' },
    { label: 'Analytics', path: '/department/analytics', icon: 'chart' },
    { label: 'Staff', path: '/department/staff', icon: 'users' },
  ],
  ADMIN: [
    { label: 'Dashboard', path: '/admin', icon: 'dashboard' },
    { label: 'All tickets', path: '/admin/tickets', icon: 'ticket' },
    { label: 'Analytics', path: '/admin/analytics', icon: 'chart' },
    { label: 'Users', path: '/admin/users', icon: 'users' },
    { label: 'Departments', path: '/admin/departments', icon: 'building' },
    { label: 'Campus map', path: '/admin/map', icon: 'map' },
    { label: 'Settings', path: '/admin/settings', icon: 'settings' },
  ],
  HEAD: [
    { label: 'Dashboard', path: '/head', icon: 'dashboard' },
    { label: 'Department overview', path: '/head/overview', icon: 'building' },
    { label: 'Assignments', path: '/head/assignments', icon: 'ticket' },
    { label: 'Escalations', path: '/head/escalations', icon: 'alert' },
    { label: 'Reports', path: '/head/reports', icon: 'chart' },
  ],
};
