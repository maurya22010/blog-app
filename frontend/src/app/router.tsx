import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { PublicLayout } from '../components/layout/PublicLayout';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { BlogDetailPage } from '../features/blogs/pages/BlogDetailPage';
import { BlogListPage } from '../features/blogs/pages/BlogListPage';
import { CreateBlogPage } from '../features/blogs/pages/CreateBlogPage';
import { DashboardPage } from '../features/blogs/pages/DashboardPage';
import { EditBlogPage } from '../features/blogs/pages/EditBlogPage';
import { NotFoundPage } from '../features/blogs/pages/NotFoundPage';
import { PublicBlogDetailPage } from '../features/blogs/pages/PublicBlogDetailPage';
import { PublicBlogListPage } from '../features/blogs/pages/PublicBlogListPage';

export const router = createBrowserRouter([
  // Public blog routes
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <Navigate to="/blog" replace /> },
      { path: '/blog', element: <PublicBlogListPage /> },
      { path: '/blog-detail/:id', element: <PublicBlogDetailPage /> },
    ],
  },

  // Admin-only login route (no public link or /login redirect)
  { path: '/admin/login', element: <LoginPage /> },

  // Protected Admin routes
  {
    path: '/admin',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/admin/dashboard" replace /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'blogs', element: <BlogListPage /> },
          { path: 'blogs/new', element: <CreateBlogPage /> },
          { path: 'blogs/:id', element: <BlogDetailPage /> },
          { path: 'blogs/:id/edit', element: <EditBlogPage /> },
        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
]);
