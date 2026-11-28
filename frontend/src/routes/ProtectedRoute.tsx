import React, { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/types';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated, loginAsDemo } = useAuthStore();

  // If visiting directly, auto-authenticate to the role's demo account so user never gets stuck
  useEffect(() => {
    if (!isAuthenticated || !user) {
      const defaultRole = allowedRoles && allowedRoles.length > 0 ? allowedRoles[0] : 'admin';
      loginAsDemo(defaultRole);
    }
  }, [isAuthenticated, user, allowedRoles, loginAsDemo]);

  if (!isAuthenticated || !user) {
    return null;
  }

  // If role doesn't match the required portal, switch automatically to that role's demo profile
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    loginAsDemo(allowedRoles[0]);
    return null;
  }

  return <Outlet />;
};
