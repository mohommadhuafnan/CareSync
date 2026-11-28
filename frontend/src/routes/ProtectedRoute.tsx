import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { UserRole, normalizeRole, rolePortalPath } from '@/types';
import { ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated, token, isLoading } = useAuthStore();
  const location = useLocation();

  // If rehydrating, show loading spinner to prevent early redirect
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-muted">Authenticating CareSync session...</p>
        </div>
      </div>
    );
  }

  // If there's no auth token, redirect to login
  if (!isAuthenticated && !token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If store has token but user not yet hydrated from localStorage
  if (!user) {
    const savedUser = localStorage.getItem('caresync_user');
    if (!savedUser) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
    // Waiting for initial hydration
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-muted">Authenticating CareSync session...</p>
        </div>
      </div>
    );
  }

  // Check role authorization
  if (allowedRoles && allowedRoles.length > 0) {
    const userNorm = normalizeRole(user.role);
    const isAllowed = allowedRoles.some((role) => normalizeRole(role) === userNorm);

    if (!isAllowed) {
      // Role mismatch: Return clear 403 unauthorized view with link to user's assigned portal
      const correctPortal = rolePortalPath(user.role);
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-red-100 shadow-sm text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-ink font-heading">403 - Access Denied</h2>
            <p className="text-xs text-muted leading-relaxed">
              Your account ({user.email}) is registered under the <strong className="text-ink capitalize">{userNorm.replace('_', ' ')}</strong> role and cannot access this administrative portal.
            </p>
            <div className="pt-2">
              <a
                href={correctPortal}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-md transition-colors"
              >
                Go to My Assigned Portal ({correctPortal})
              </a>
            </div>
          </div>
        </div>
      );
    }
  }

  return <Outlet />;
};
