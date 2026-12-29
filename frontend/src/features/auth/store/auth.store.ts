import { create } from 'zustand';
import { authService } from '../services/auth.service';
import type { Admin, LoginPayload } from '../types/auth.types';

interface AuthState {
  admin: Admin | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionMessage: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  clearAuthWithMessage: (message: string) => void;
  clearSessionMessage: () => void;
}

/**
 * Global authentication store.
 * Stores ONLY non-sensitive admin profile and auth status — never JWT tokens.
 */
export const useAuthStore = create<AuthState>((set) => ({
  admin: null,
  isAuthenticated: false,
  isLoading: true,
  sessionMessage: null,

  login: async (payload: LoginPayload) => {
    const admin = await authService.login(payload);
    set({
      admin,
      isAuthenticated: true,
      isLoading: false,
      sessionMessage: null,
    });
  },

  logout: async () => {
    try {
      await authService.logout();
    } finally {
      set({
        admin: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  initializeAuth: async () => {
    set({ isLoading: true });
    try {
      const admin = await authService.getCurrentAdmin();
      set({
        admin,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch {
      set({
        admin: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  clearAuthWithMessage: (message: string) => {
    set({
      admin: null,
      isAuthenticated: false,
      isLoading: false,
      sessionMessage: message,
    });
  },

  clearSessionMessage: () => {
    set({ sessionMessage: null });
  },
}));
