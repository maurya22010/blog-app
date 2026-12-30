import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ExternalLink, FileText, LayoutDashboard, LogOut, Menu, PenSquare, X } from 'lucide-react';
import { useAuthStore } from '../../features/auth/store/auth.store';
import { useToast } from '../common/ToastContext';

const navItems = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/blogs', label: 'Articles', icon: FileText },
  { to: '/admin/blogs/new', label: 'New Article', icon: PenSquare },
];

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuthStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast('You have been signed out.', 'info');
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#F7F8FC] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 max-w-[85vw] h-full shrink-0 bg-white border-r border-[#E2E8F0] flex flex-col transform transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-[#E2E8F0]">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#5145E5] text-white flex items-center justify-center font-bold text-sm shadow-subtle group-hover:scale-105 transition-transform">
              I
            </div>
            <span className="font-semibold text-[#111827] tracking-tight text-[15px]">Inkwell</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav
          className="flex-1 overflow-y-auto custom-scrollbar px-3 py-4 space-y-1"
          aria-label="Main navigation"
        >
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin/blogs'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#EEF0FF] text-[#5145E5]'
                    : 'text-[#64748B] hover:bg-slate-100 hover:text-[#111827]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-[#5145E5]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#5145E5]' : 'text-[#94A3B8]'}`}
                    aria-hidden="true"
                  />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="shrink-0 p-4 border-t border-slate-200 space-y-1">
          <Link
            to="/blogs"
            className="w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            View live blog
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden">
        <header className="h-16 shrink-0 bg-white/90 backdrop-blur-md border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-3 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg p-2 text-[#64748B] hover:bg-slate-100 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm font-medium text-[#64748B] hidden sm:block">
              Editorial Workspace
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/blogs"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#64748B] hover:border-[#C7CEFE] hover:text-[#5145E5] transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Live blog
            </Link>
            {admin && (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-[#111827] leading-tight">
                    {admin.username}
                  </p>
                  <p className="text-xs text-[#64748B]">{admin.email}</p>
                </div>
                <div
                  className="h-9 w-9 rounded-full bg-[#EEF0FF] text-[#5145E5] ring-2 ring-white shadow-subtle flex items-center justify-center text-sm font-semibold uppercase"
                  aria-hidden="true"
                >
                  {admin.username.slice(0, 1)}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8 w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
