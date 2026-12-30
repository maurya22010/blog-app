import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, useParams } from 'react-router-dom';
import { Spinner } from '../components/common/Spinner';
import { AppLayout } from '../components/layout/AppLayout';
import { PublicLayout } from '../components/layout/PublicLayout';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';

const LoginPage = lazy(() =>
  import('../features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const BlogDetailPage = lazy(() =>
  import('../features/blogs/pages/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage }))
);
const BlogListPage = lazy(() =>
  import('../features/blogs/pages/BlogListPage').then((m) => ({ default: m.BlogListPage }))
);
const CreateBlogPage = lazy(() =>
  import('../features/blogs/pages/CreateBlogPage').then((m) => ({ default: m.CreateBlogPage }))
);
const DashboardPage = lazy(() =>
  import('../features/blogs/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const EditBlogPage = lazy(() =>
  import('../features/blogs/pages/EditBlogPage').then((m) => ({ default: m.EditBlogPage }))
);
const NotFoundPage = lazy(() =>
  import('../features/blogs/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const PublicBlogDetailPage = lazy(() =>
  import('../features/blogs/pages/PublicBlogDetailPage').then((m) => ({
    default: m.PublicBlogDetailPage,
  }))
);
const PublicBlogListPage = lazy(() =>
  import('../features/blogs/pages/PublicBlogListPage').then((m) => ({
    default: m.PublicBlogListPage,
  }))
);

function withSuspense(element: ReactNode) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[40vh] flex items-center justify-center">
          <Spinner label="Loading page..." />
        </div>
      }
    >
      {element}
    </Suspense>
  );
}

function LegacyBlogDetailRedirect() {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={id ? `/blogs/${id}` : '/blogs'} replace />;
}

export const router = createBrowserRouter([
  // Public blog routes
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <Navigate to="/blogs" replace /> },
      { path: '/blogs', element: withSuspense(<PublicBlogListPage />) },
      { path: '/blogs/:id', element: withSuspense(<PublicBlogDetailPage />) },
      // Legacy route redirects
      { path: '/blog', element: <Navigate to="/blogs" replace /> },
      { path: '/blog-detail/:id', element: <LegacyBlogDetailRedirect /> },
    ],
  },

  // Admin-only login route
  { path: '/admin/login', element: withSuspense(<LoginPage />) },

  // Protected Admin routes
  {
    path: '/admin',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/admin/dashboard" replace /> },
          { path: 'dashboard', element: withSuspense(<DashboardPage />) },
          { path: 'blogs', element: withSuspense(<BlogListPage />) },
          { path: 'blogs/new', element: withSuspense(<CreateBlogPage />) },
          { path: 'blogs/:id', element: withSuspense(<BlogDetailPage />) },
          { path: 'blogs/:id/edit', element: withSuspense(<EditBlogPage />) },
        ],
      },
    ],
  },

  { path: '*', element: withSuspense(<NotFoundPage />) },
]);
