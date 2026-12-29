import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { useAuthStore } from '../features/auth/store/auth.store';
import { registerSessionExpiredHandler } from '../services/api-client';
import { AppProviders } from './providers';
import { router } from './router';

export function App() {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const clearAuthWithMessage = useAuthStore((state) => state.clearAuthWithMessage);

  useEffect(() => {
    registerSessionExpiredHandler((message) => {
      clearAuthWithMessage(message);
    });
    void initializeAuth();
  }, [initializeAuth, clearAuthWithMessage]);

  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
