import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Spinner } from '../../../components/common/Spinner';
import { useAuthStore } from '../store/auth.store';

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const location = useLocation();

  if (isLoading) {
    return <Spinner fullScreen label="Checking your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
