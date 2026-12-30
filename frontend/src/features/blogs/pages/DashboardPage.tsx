import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, PenSquare, Plus } from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Button } from '../../../components/common/Button';
import { EmptyState } from '../../../components/common/EmptyState';
import { Spinner } from '../../../components/common/Spinner';
import { normalizeApiError } from '../../../services/error-handler';
import { formatDate } from '../../../utils/formatters';
import { useAuthStore } from '../../auth/store/auth.store';
import { blogService } from '../services/blog.service';
import type { Blog } from '../types/blog.types';

export function DashboardPage() {
  const { admin } = useAuthStore();
  const [totalBlogs, setTotalBlogs] = useState(0);
  const [recentBlogs, setRecentBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await blogService.listBlogs({
          page: 1,
          limit: 5,
          sort: 'created_at',
          order: 'desc',
        });
        if (!active) return;
        setTotalBlogs(result.total);
        setRecentBlogs(result.items);
      } catch (err) {
        if (!active) return;
        setError(normalizeApiError(err).message);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return <Spinner label="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back{admin ? `, ${admin.username}` : ''}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Track your published articles and jump straight into writing.
          </p>
        </div>
        <Link to="/admin/blogs/new">
          <Button leftIcon={<Plus className="h-4 w-4" />}>New Article</Button>
        </Link>
      </div>

      {error && <Alert variant="error" message={error} />}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">Published Articles</span>
            <div className="h-9 w-9 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{totalBlogs}</p>
          <p className="mt-1 text-xs text-slate-500">Live on your blog right now</p>
        </div>

        <Link
          to="/admin/blogs/new"
          className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm hover:border-brand-300 transition-colors group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">Write</span>
            <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <PenSquare className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 text-lg font-semibold text-slate-900 group-hover:text-brand-700">
            Start a new article
          </p>
          <p className="mt-1 text-xs text-slate-500">Draft and publish with cover media</p>
        </Link>

        <Link
          to="/admin/blogs"
          className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm hover:border-brand-300 transition-colors group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">Library</span>
            <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 text-lg font-semibold text-slate-900 group-hover:text-brand-700">
            Browse your library
          </p>
          <p className="mt-1 text-xs text-slate-500">Search, filter, update, or remove articles</p>
        </Link>
      </div>

      {/* Recently Created Blogs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Recent Articles</h3>
          <Link
            to="/admin/blogs"
            className="text-sm font-medium text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
          >
            View all
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {recentBlogs.length === 0 ? (
          <EmptyState
            title="Your library is empty"
            description="Publish your first article to see it appear here and on your live blog."
            action={
              <Link to="/admin/blogs/new">
                <Button leftIcon={<Plus className="h-4 w-4" />}>Publish your first article</Button>
              </Link>
            }
          />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-200">
            {recentBlogs.map((blog) => (
              <div
                key={blog.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-slate-50 transition-colors"
              >
                <div className="min-w-0">
                  <Link
                    to={`/admin/blogs/${blog.id}`}
                    className="text-base font-semibold text-slate-900 hover:text-brand-700 line-clamp-1"
                  >
                    {blog.title}
                  </Link>
                  <p className="mt-0.5 text-sm text-slate-600 line-clamp-1">
                    {blog.description}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                    {blog.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatDate(blog.created_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
