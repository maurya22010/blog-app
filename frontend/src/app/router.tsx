import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { BlogDetailPage } from '../features/blogs/pages/BlogDetailPage';
import { BlogListPage } from '../features/blogs/pages/BlogListPage';
import { CreateBlogPage } from '../features/blogs/pages/CreateBlogPage';
import { DashboardPage } from '../features/blogs/pages/DashboardPage';
import { EditBlogPage } from '../features/blogs/pages/EditBlogPage';
import { NotFoundPage } from '../features/blogs/pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'blogs', element: <BlogListPage /> },
          { path: 'blogs/new', element: <CreateBlogPage /> },
          { path: 'blogs/:id', element: <BlogDetailPage /> },
          { path: 'blogs/:id/edit', element: <EditBlogPage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
