import { create } from 'zustand';
import { User, UserRole, normalizeRole } from '@/types';
import { MOCK_USERS } from '@/api/mock';
import { apiClient } from '@/api/client';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  loginAsDemo: (role: UserRole) => void;
  rehydrateAuth: () => Promise<void>;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthStore>((set, get) => {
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
    isLoading: !!savedToken && !initialUser, // loading if token exists but user not loaded yet
    login: (token, user) => {
      localStorage.setItem('caresync_token', token);
      localStorage.setItem('caresync_user', JSON.stringify(user));
      set({ token, user, isAuthenticated: true, isLoading: false });
    },
    logout: () => {
      localStorage.removeItem('caresync_token');
      localStorage.removeItem('caresync_user');
      set({ token: null, user: null, isAuthenticated: false, isLoading: false });
    },
    setUser: (user) => {
      localStorage.setItem('caresync_user', JSON.stringify(user));
      set({ user });
    },
    loginAsDemo: (role) => {
      const norm = normalizeRole(role);
      const demoKey = norm === 'hospital_admin' ? 'admin' : norm === 'super_admin' ? 'super' : norm;
      const demoUser = MOCK_USERS[demoKey] || MOCK_USERS[role] || MOCK_USERS.patient;
      const fakeToken = `mock-jwt-token-for-${norm}-${Date.now()}`;
      localStorage.setItem('caresync_token', fakeToken);
      localStorage.setItem('caresync_user', JSON.stringify(demoUser));
      set({ token: fakeToken, user: demoUser, isAuthenticated: true, isLoading: false });
    },
    rehydrateAuth: async () => {
      const token = localStorage.getItem('caresync_token');
      if (!token) {
        set({ isLoading: false, isAuthenticated: false, user: null });
        return;
      }
      try {
        set({ isLoading: true });
        const res = await apiClient.get('/auth/me');
        if (res.data) {
          localStorage.setItem('caresync_user', JSON.stringify(res.data));
          set({ user: res.data, isAuthenticated: true, isLoading: false });
        }
      } catch (err: any) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.removeItem('caresync_token');
          localStorage.removeItem('caresync_user');
          set({ token: null, user: null, isAuthenticated: false, isLoading: false });
        } else {
          // Network hiccup or offline - keep cached user if present
          set({ isLoading: false });
        }
      }
    },
  };
});
