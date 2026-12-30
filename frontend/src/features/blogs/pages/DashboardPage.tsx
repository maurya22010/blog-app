import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Edit3,
  Eye,
  FolderKanban,
  Plus,
  Sparkles,
} from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Button } from '../../../components/common/Button';
import { CategoryBadge, getCategoryStyle } from '../../../components/common/CategoryBadge';
import { EmptyState } from '../../../components/common/EmptyState';
import { DashboardSkeleton } from '../../../components/common/Skeleton';
import { normalizeApiError } from '../../../services/error-handler';
import { countWords, estimateReadTime, formatDate, getTimeGreeting } from '../../../utils/formatters';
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
    const controller = new AbortController();
    const loadDashboard = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await blogService.listBlogs(
          {
            page: 1,
            limit: 5,
            sort: 'created_at',
            order: 'desc',
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        setTotalBlogs(result.total);
        setRecentBlogs(result.items);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(normalizeApiError(err).message);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void loadDashboard();
    return () => {
      controller.abort();
    };
  }, []);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const categoryCounts = recentBlogs.reduce<Record<string, number>>((acc, blog) => {
    acc[blog.category] = (acc[blog.category] || 0) + 1;
    return acc;
  }, {});
  const topCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const activeCategoryCount = Object.keys(categoryCounts).length;
  const avgReadMinutes =
    recentBlogs.length > 0
      ? Math.max(
          1,
          Math.round(
            recentBlogs.reduce((sum, blog) => sum + Math.ceil(countWords(blog.content) / 200), 0) /
              recentBlogs.length
          )
        )
      : 0;
  const latestPublished = recentBlogs[0] ? formatDate(recentBlogs[0].created_at) : '—';

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-[#EEF0FF]/70 p-6 sm:p-7 shadow-subtle flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5145E5]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Inkwell Studio
          </span>
          <h2 className="text-[28px] sm:text-[32px] font-bold text-[#111827] tracking-tight leading-tight">
            {getTimeGreeting()}
            {admin ? `, ${admin.username}` : ''}
          </h2>
          <p className="text-sm text-[#64748B]">
            Track your published articles and manage your editorial workspace.
          </p>
        </div>
        <Link to="/admin/blogs/new" className="w-full sm:w-auto shrink-0">
          <Button leftIcon={<Plus className="h-4 w-4" />} className="w-full sm:w-auto">
            New Article
          </Button>
        </Link>
      </div>

      {error && <Alert variant="error" message={error} />}

      {/* Statistics Cards (real data only) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 sm:p-6 shadow-subtle hover:shadow-card transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#64748B]">Published Articles</span>
            <div className="h-9 w-9 rounded-lg bg-[#EEF0FF] text-[#5145E5] flex items-center justify-center shrink-0">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#111827]">{totalBlogs}</p>
          <p className="mt-1 text-xs text-[#94A3B8]">Live on your blog right now</p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 sm:p-6 shadow-subtle hover:shadow-card transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#64748B]">Active Categories</span>
            <div className="h-9 w-9 rounded-lg bg-[#F3E8FF] text-[#7E22CE] flex items-center justify-center shrink-0">
              <FolderKanban className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#111827]">{activeCategoryCount}</p>
          <p className="mt-1 text-xs text-[#94A3B8]">Across recent articles</p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 sm:p-6 shadow-subtle hover:shadow-card transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#64748B]">Avg. Reading Time</span>
            <div className="h-9 w-9 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center shrink-0">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#111827]">
            {avgReadMinutes > 0 ? `${avgReadMinutes}m` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">Estimated at 200 words/min</p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 sm:p-6 shadow-subtle hover:shadow-card transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#64748B]">Latest Published</span>
            <div className="h-9 w-9 rounded-lg bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Calendar className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#111827] leading-9">{latestPublished}</p>
          <p className="mt-1 text-xs text-[#94A3B8]">Most recent article date</p>
        </div>
      </div>

      {/* Category Distribution (computed from recent articles, zero extra API calls) */}
      {topCategories.length > 0 && (
        <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 sm:p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#111827]">Recent topic distribution</h3>
            <span className="text-xs text-[#94A3B8]">Based on latest {recentBlogs.length} articles</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topCategories.map(([cat, count]) => {
              const pct = Math.round((count / recentBlogs.length) * 100);
              const style = getCategoryStyle(cat);
              return (
                <div key={cat} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <CategoryBadge category={cat} />
                    <span className="text-[#64748B] font-medium">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${style.bar} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recently Created Blogs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-[#111827] tracking-tight">Recent Articles</h3>
          <Link
            to="/admin/blogs"
            className="text-sm font-medium text-[#5145E5] hover:text-[#4338CA] inline-flex items-center gap-1 transition-colors"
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
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-subtle divide-y divide-slate-100 overflow-hidden">
            {recentBlogs.map((blog) => (
              <div
                key={blog.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-slate-50/70 transition-colors group"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <Link
                    to={`/admin/blogs/${blog.id}`}
                    state={{ blog }}
                    className="h-14 w-20 rounded-lg bg-slate-100 overflow-hidden shrink-0 hidden sm:block border border-[#E2E8F0]"
                  >
                    {blog.image_url ? (
                      <img
                        src={blog.image_url}
                        alt=""
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-[#94A3B8]">
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                      </div>
                    )}
                  </Link>
                  <div className="min-w-0">
                    <Link
                      to={`/admin/blogs/${blog.id}`}
                      state={{ blog }}
                      className="text-[17px] font-semibold text-[#111827] hover:text-[#5145E5] line-clamp-1 transition-colors"
                    >
                      {blog.title}
                    </Link>
                    <p className="mt-0.5 text-[13px] text-[#64748B] line-clamp-1">
                      {blog.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs text-[#64748B]">
                      <CategoryBadge category={blog.category} />
                      <span className="inline-flex items-center rounded-full bg-[#DCFCE7] text-[#16A34A] px-2 py-0.5 font-semibold">
                        Published
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                        {estimateReadTime(blog.content)}
                      </span>
                      <span className="text-[#94A3B8]">{formatDate(blog.created_at)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <Link
                    to={`/admin/blogs/${blog.id}`}
                    state={{ blog }}
                    aria-label={`View ${blog.title}`}
                    className="rounded-lg p-2 text-[#64748B] hover:bg-slate-200/70 hover:text-[#111827] transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  <Link
                    to={`/admin/blogs/${blog.id}/edit`}
                    state={{ blog }}
                    aria-label={`Edit ${blog.title}`}
                    className="rounded-lg p-2 text-[#64748B] hover:bg-[#EEF0FF] hover:text-[#5145E5] transition-colors"
                  >
                    <Edit3 className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
