import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthShell } from '@/components/auth/AuthShell';
import { useAuthStore } from '@/store/authStore';
import { rolePortalPath } from '@/types';

export const AuthPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading } = useAuthStore();

  const isRegister = location.pathname.includes('/register');
  const mode = isRegister ? 'register' : 'login';

  // If already logged in, redirect straight to their role portal
  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      navigate(rolePortalPath(user.role), { replace: true });
    }
  }, [isAuthenticated, isLoading, user, navigate]);

  const handleToggleMode = () => {
    const nextPath = mode === 'login' ? '/register' : '/login';
    navigate(nextPath, { replace: true });
  };

  return <AuthShell mode={mode} onToggleMode={handleToggleMode} />;
};

// Aliases for backwards compatibility with existing imports
export const LoginPage = AuthPage;
export const RegisterPage = AuthPage;
