import { create } from 'zustand';
import { User, UserRole } from '@/types';
import { MOCK_USERS } from '@/api/mock';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  loginAsDemo: (role: UserRole) => void;
}

export const useAuthStore = create<AuthStore>((set) => {
  // Load initial from localStorage
  const savedToken = localStorage.getItem('caresync_token');
  const savedUser = localStorage.getItem('caresync_user');
  let initialUser: User | null = null;
  if (savedUser) {
    try {
      initialUser = JSON.parse(savedUser);
    } catch {
      initialUser = null;
    }
  }

  return {
    user: initialUser,
    token: savedToken,
    isAuthenticated: !!savedToken,
    login: (token, user) => {
      localStorage.setItem('caresync_token', token);
      localStorage.setItem('caresync_user', JSON.stringify(user));
      set({ token, user, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem('caresync_token');
      localStorage.removeItem('caresync_user');
      set({ token: null, user: null, isAuthenticated: false });
    },
    loginAsDemo: (role) => {
      const demoUser = MOCK_USERS[role] || MOCK_USERS.patient;
      const fakeToken = `mock-jwt-token-for-${role}-${Date.now()}`;
      localStorage.setItem('caresync_token', fakeToken);
      localStorage.setItem('caresync_user', JSON.stringify(demoUser));
      set({ token: fakeToken, user: demoUser, isAuthenticated: true });
    },
  };
});
