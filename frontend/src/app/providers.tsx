import type { ReactNode } from 'react';
import { ToastProvider } from '../components/common/ToastContext';

export function AppProviders({ children }: { children: ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
