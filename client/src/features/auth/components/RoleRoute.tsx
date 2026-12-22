import { Outlet } from 'react-router-dom';
import { ForbiddenPage } from '../../../pages/ForbiddenPage';
import type { UserRole } from '../../../types/common.types';
import { useAuth } from '../hooks/useAuth';

interface RoleRouteProps {
  allowedRoles: UserRole[];
}

export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <ForbiddenPage />;
  }

  return <Outlet />;
}
