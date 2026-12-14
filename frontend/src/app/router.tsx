import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { RoleRoute } from '@/routes/RoleRoute';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useRealtimeSync } from '@/hooks/useRealtimeSync';

import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPassword } from '@/components/auth/ForgotPassword';

import { StudentDashboard } from '@/pages/student/StudentDashboard';
import { CreateIssuePage } from '@/pages/student/CreateIssuePage';
import { MyTicketsPage } from '@/pages/student/MyTicketsPage';
import { CampusMapPage as StudentCampusMapPage } from '@/pages/student/CampusMapPage';
import { ProfilePage as StudentProfilePage } from '@/pages/student/ProfilePage';

import { StaffDashboard } from '@/pages/staff/StaffDashboard';
import { AssignedTicketsPage } from '@/pages/staff/AssignedTicketsPage';
import { TicketDetailsPage as StaffTicketDetailsPage } from '@/pages/staff/TicketDetailsPage';
import { ProfilePage as StaffProfilePage } from '@/pages/staff/ProfilePage';

import { DepartmentDashboard } from '@/pages/department/DepartmentDashboard';
import { DepartmentTicketsPage } from '@/pages/department/DepartmentTicketsPage';
import { AssignTicketsPage } from '@/pages/department/AssignTicketsPage';
import { DepartmentAnalyticsPage } from '@/pages/department/DepartmentAnalyticsPage';
import { StaffManagementPage } from '@/pages/department/StaffManagementPage';

import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AllTicketsPage } from '@/pages/admin/AllTicketsPage';
import { AnalyticsPage } from '@/pages/admin/AnalyticsPage';
import { UsersPage } from '@/pages/admin/UsersPage';
import { DepartmentsPage } from '@/pages/admin/DepartmentsPage';
import { CampusMapPage as AdminCampusMapPage } from '@/pages/admin/CampusMapPage';
import { SettingsPage } from '@/pages/admin/SettingsPage';

import { HeadDashboard } from '@/pages/head/HeadDashboard';
import { DepartmentOverviewPage } from '@/pages/head/DepartmentOverviewPage';
import { AssignmentsPage } from '@/pages/head/AssignmentsPage';
import { EscalationsPage } from '@/pages/head/EscalationsPage';
import { ReportsPage } from '@/pages/head/ReportsPage';

export function AppRouter() {
  // Keeps one live WebSocket connection open for the whole signed-in session,
  // so every dashboard's data refreshes the moment something changes server-side.
  useRealtimeSync();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/forgot-password"
        element={
          <div className="flex min-h-screen items-center justify-center bg-surface dark:bg-ink-950 px-6">
            <div className="w-full max-w-sm">
              <ForgotPassword />
            </div>
          </div>
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route element={<RoleRoute allowedRoles={['STUDENT']} />}>
            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/student/new" element={<CreateIssuePage />} />
            <Route path="/student/tickets" element={<MyTicketsPage />} />
            <Route path="/student/map" element={<StudentCampusMapPage />} />
            <Route path="/student/profile" element={<StudentProfilePage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={['STAFF']} />}>
            <Route path="/staff" element={<StaffDashboard />} />
            <Route path="/staff/tickets" element={<AssignedTicketsPage />} />
            <Route path="/staff/profile" element={<StaffProfilePage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={['DEPARTMENT']} />}>
            <Route path="/department" element={<DepartmentDashboard />} />
            <Route path="/department/tickets" element={<DepartmentTicketsPage />} />
            <Route path="/department/assign" element={<AssignTicketsPage />} />
            <Route path="/department/analytics" element={<DepartmentAnalyticsPage />} />
            <Route path="/department/staff" element={<StaffManagementPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/tickets" element={<AllTicketsPage />} />
            <Route path="/admin/analytics" element={<AnalyticsPage />} />
            <Route path="/admin/users" element={<UsersPage />} />
            <Route path="/admin/departments" element={<DepartmentsPage />} />
            <Route path="/admin/map" element={<AdminCampusMapPage />} />
            <Route path="/admin/settings" element={<SettingsPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={['HEAD']} />}>
            <Route path="/head" element={<HeadDashboard />} />
            <Route path="/head/overview" element={<DepartmentOverviewPage />} />
            <Route path="/head/assignments" element={<AssignmentsPage />} />
            <Route path="/head/escalations" element={<EscalationsPage />} />
            <Route path="/head/reports" element={<ReportsPage />} />
          </Route>

          {/* Cross-role ticket detail link used by notifications / dashboards */}
          <Route path="/tickets/:id" element={<StaffTicketDetailsPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
