import { Link, Outlet } from 'react-router-dom';
import { LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '../../features/auth/store/auth.store';

export function PublicLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <Link to="/blog" className="flex items-center gap-2.5 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-sm">
              B
            </div>
            <span className="font-semibold text-slate-900 tracking-tight">BlogStudio</span>
          </Link>

          <nav className="flex items-center gap-2.5 sm:gap-4" aria-label="Public navigation">
            <Link
              to="/blog"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Blogs
            </Link>
            {isAuthenticated && (
              <Link
                to="/admin/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 sm:px-3.5 sm:py-2 text-sm font-medium text-white hover:bg-brand-700 transition-colors whitespace-nowrap"
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                Dashboard
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} BlogStudio. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
