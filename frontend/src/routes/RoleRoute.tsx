import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_HOME_ROUTE } from '@/utils/constants';
import type { UserRole } from '@/types/auth';

interface RoleRouteProps {
  allowedRoles: UserRole[];
}

export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (!allowedRoles.includes(user.role)) {
    // Logged in, but wrong role for this subtree — bounce to their own home.
    return <Navigate to={ROLE_HOME_ROUTE[user.role]} replace />;
  }

  return <Outlet />;
}
