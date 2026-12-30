import { Link, Outlet } from 'react-router-dom';
import { LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '../../features/auth/store/auth.store';

export function PublicLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <div className="min-h-screen bg-[#F7F8FC] flex flex-col">
      <header className="h-16 bg-white/85 backdrop-blur-md border-b border-[#E2E8F0] sticky top-0 z-20 transition-shadow">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <Link to="/blogs" className="flex items-center gap-2.5 shrink-0 group">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#5145E5] text-white flex items-center justify-center font-bold text-sm shadow-subtle group-hover:scale-105 transition-transform">
              I
            </div>
            <span className="font-semibold text-[#111827] tracking-tight text-[15px]">Inkwell</span>
          </Link>

          <nav className="flex items-center gap-2.5 sm:gap-4" aria-label="Public navigation">
            <Link
              to="/blogs"
              className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#64748B] hover:bg-slate-100 hover:text-[#111827] transition-colors"
            >
              Blogs
            </Link>
            {isAuthenticated && (
              <Link
                to="/admin/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#5145E5] px-3 py-1.5 sm:px-3.5 sm:py-2 text-sm font-semibold text-white shadow-subtle hover:bg-[#4338CA] transition-all whitespace-nowrap"
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                Dashboard
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded bg-brand-600 text-white flex items-center justify-center font-bold text-[10px]">
              I
            </div>
            <span>© {new Date().getFullYear()} Inkwell. All rights reserved.</span>
          </div>
          <p className="text-slate-400">Thoughtful writing, cleanly published.</p>
        </div>
      </footer>
    </div>
  );
}
