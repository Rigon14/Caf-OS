import { create } from 'zustand';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  rehydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('cafeos_token'),
  isAuthenticated: !!localStorage.getItem('cafeos_token'),

  login: (user, accessToken, refreshToken) => {
    localStorage.setItem('cafeos_token', accessToken);
    localStorage.setItem('cafeos_refresh_token', refreshToken);
    localStorage.setItem('cafeos_user', JSON.stringify(user)); // Store user too
    set({ user, token: accessToken, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('cafeos_token');
    localStorage.removeItem('cafeos_refresh_token');
    localStorage.removeItem('cafeos_user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  setUser: (user) => set({ user }),

  rehydrate: () => {
    const savedUser = localStorage.getItem('cafeos_user');
    if (savedUser) {
      try {
        set({ user: JSON.parse(savedUser) });
      } catch {
        // Invalid JSON, clear it
        localStorage.removeItem('cafeos_user');
      }
    }
  },
}));

// Auto-rehydrate on app startup
useAuthStore.getState().rehydrate();
