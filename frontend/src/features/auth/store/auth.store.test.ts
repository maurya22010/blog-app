import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authService } from '../services/auth.service';
import { useAuthStore } from './auth.store';

describe('useAuthStore.initializeAuth', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      admin: null,
      isAuthenticated: false,
      isLoading: true,
      sessionMessage: null,
    });
  });

  it('deduplicates concurrent initializeAuth calls into a single API request', async () => {
    let resolveAdmin: (value: {
      id: string;
      username: string;
      email: string;
      is_active: boolean;
      created_at: string;
    }) => void;

    const spy = vi.spyOn(authService, 'getCurrentAdmin').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveAdmin = resolve;
        })
    );

    const first = useAuthStore.getState().initializeAuth();
    const second = useAuthStore.getState().initializeAuth();

    resolveAdmin!({
      id: '11111111-1111-4111-8111-111111111111',
      username: 'admin',
      email: 'admin@example.com',
      is_active: true,
      created_at: new Date().toISOString(),
    });

    await Promise.all([first, second]);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().isLoading).toBe(false);
  });
});
