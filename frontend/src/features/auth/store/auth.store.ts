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

const SESSION_HINT_KEY = 'blogstudio_has_session';

function hasSessionHint(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function setSessionHint(active: boolean): void {
  try {
    if (typeof window === 'undefined') return;
    if (active) {
      window.localStorage.setItem(SESSION_HINT_KEY, '1');
    } else {
      window.localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage errors (e.g. restricted browsing modes)
  }
}

let authInitPromise: Promise<void> | null = null;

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
    setSessionHint(true);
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
      setSessionHint(false);
      set({
        admin: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  initializeAuth: async () => {
    if (!hasSessionHint()) {
      set({
        admin: null,
        isAuthenticated: false,
        isLoading: false,
      });
      return;
    }

    if (authInitPromise) {
      return authInitPromise;
    }

    set({ isLoading: true });
    authInitPromise = (async () => {
      try {
        const admin = await authService.getCurrentAdmin();
        setSessionHint(true);
        set({
          admin,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch {
        setSessionHint(false);
        set({
          admin: null,
          isAuthenticated: false,
          isLoading: false,
        });
      } finally {
        authInitPromise = null;
      }
    })();

    return authInitPromise;
  },

  clearAuthWithMessage: (message: string) => {
    setSessionHint(false);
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
