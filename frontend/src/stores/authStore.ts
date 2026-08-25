import { create } from 'zustand';
import { User } from '../types';
import { authApi } from '../api/auth.api';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  isLoading: boolean;

  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  clearAuth: () => void;
  logout: () => void;
  setUser: (user: User) => void;
  updateUser: (userPartial: Partial<User>) => void;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  isAuthenticated: false,
  isInitialized: false,
  isLoading: false,

  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    set({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: true,
      isInitialized: true,
      isLoading: false,
    });
  },

  clearAuth: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isInitialized: true,
      isLoading: false,
    });
  },

  logout: () => {
    authApi.logout().catch(() => {});
    get().clearAuth();
  },

  setUser: (user) => {
    set({ user });
  },

  updateUser: (userPartial) => {
    const currentUser = get().user;
    if (currentUser) {
      set({ user: { ...currentUser, ...userPartial } });
    }
  },

  restoreSession: async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      set({ isInitialized: true, isAuthenticated: false, user: null });
      return;
    }

    set({ isLoading: true });
    try {
      const response = await authApi.getMe();
      if (response.success && response.data?.user) {
        set({
          user: response.data.user,
          accessToken: token,
          refreshToken: localStorage.getItem('refreshToken'),
          isAuthenticated: true,
          isInitialized: true,
          isLoading: false,
        });
      } else {
        get().clearAuth();
      }
    } catch {
      get().clearAuth();
    }
  },
}));

// Global event listener for 401 unhandled logout
if (typeof window !== 'undefined') {
  window.addEventListener('auth:logout', () => {
    useAuthStore.getState().clearAuth();
  });
}
