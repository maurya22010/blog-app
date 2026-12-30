import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Button } from '../../../components/common/Button';
import { CategoryBadge } from '../../../components/common/CategoryBadge';
import { EmptyState } from '../../../components/common/EmptyState';
import { ArticleCardSkeletonGrid } from '../../../components/common/Skeleton';
import { SelectInput } from '../../../components/forms/SelectInput';
import { TextInput } from '../../../components/forms/TextInput';
import { BLOG_CATEGORIES, SORT_OPTIONS } from '../../../constants';
import { normalizeApiError } from '../../../services/error-handler';
import { estimateReadTime, formatDate } from '../../../utils/formatters';
import { blogService } from '../services/blog.service';
import type { Blog } from '../types/blog.types';

export function PublicBlogListPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortKey, setSortKey] = useState('created_at:desc');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    const timer = window.setTimeout(() => {
      setSearch(trimmed);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, search]);

  const fetchBlogs = useCallback(
    async (signal?: AbortSignal) => {
      setIsLoading(true);
      setError(null);
      const [sort, order] = sortKey.split(':') as [
        'created_at' | 'updated_at' | 'title',
        'asc' | 'desc',
      ];
      try {
        const result = await blogService.listBlogs(
          {
            page,
            limit: 9,
            search,
            category,
            sort,
            order,
          },
          signal
        );
        if (signal?.aborted) return;
        setBlogs(result.items);
        setTotal(result.total);
        setTotalPages(result.total_pages);
      } catch (err) {
        if (signal?.aborted) return;
        setError(normalizeApiError(err).message);
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [page, search, category, sortKey]
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchBlogs(controller.signal);
    return () => {
      controller.abort();
    };
  }, [fetchBlogs]);

  const hasActiveFilter = Boolean(search) || category !== 'All';
  const showFeatured = !hasActiveFilter && page === 1 && blogs.length > 1;
  const featuredBlog = showFeatured ? blogs[0] : null;
  const gridBlogs = showFeatured ? blogs.slice(1) : blogs;

  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setCategory('All');
    setPage(1);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white px-6 py-10 sm:px-10 sm:py-14 text-center shadow-sm">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.12),_transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 border border-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Inkwell Journal
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
            Insights &amp; Stories
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto">
            Thoughtful guides, practical tutorials, and fresh perspectives across technology,
            design, and productivity.
          </p>
        </div>
      </section>

      {/* Search & Sort Bar */}
      <div className="space-y-3">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3">
          <div className="sm:col-span-2 md:col-span-6 relative">
            <Search
              className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <TextInput
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles by title..."
              aria-label="Search articles by title"
              className="pl-10 pr-9"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <SelectInput
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
            >
              <option value="All">All categories</option>
              {BLOG_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </SelectInput>
          </div>

          <div className="md:col-span-3">
            <SelectInput
              value={sortKey}
              onChange={(e) => {
                setSortKey(e.target.value);
                setPage(1);
              }}
              aria-label="Sort articles"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={`${opt.sort}:${opt.order}`} value={`${opt.sort}:${opt.order}`}>
                  {opt.label}
                </option>
              ))}
            </SelectInput>
          </div>
        </div>

        {/* Interactive Category Chips */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          role="group"
          aria-label="Quick category filter"
        >
          {['All', ...BLOG_CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all border ${
                  active
                    ? 'bg-brand-600 text-white border-brand-600 shadow-sm shadow-brand-600/20'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-brand-300 hover:text-brand-700'
                }`}
              >
                {cat === 'All' ? 'All stories' : cat}
              </button>
            );
          })}
          {hasActiveFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-colors"
            >
              <X className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {error && <Alert variant="error" message={error} />}

      {isLoading ? (
        <ArticleCardSkeletonGrid count={6} />
      ) : blogs.length === 0 ? (
        <EmptyState
          title="No articles found"
          description={
            hasActiveFilter
              ? 'Try adjusting your search or category filter.'
              : 'No blog posts have been published yet. Check back soon!'
          }
          action={
            hasActiveFilter ? (
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-8">
          {/* Featured Latest Article */}
          {featuredBlog && (
            <article className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 hover:shadow-lg transition-all duration-300 group">
              <Link
                to={`/blogs/${featuredBlog.id}`}
                state={{ blog: featuredBlog }}
                className="lg:col-span-7 block aspect-video lg:aspect-auto lg:min-h-[320px] bg-slate-100 overflow-hidden"
              >
                {featuredBlog.image_url ? (
                  <img
                    src={featuredBlog.image_url}
                    alt={featuredBlog.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                    No cover image
                  </div>
                )}
              </Link>

              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-[#FEF3C7] text-[#D97706] px-2.5 py-0.5 text-xs font-semibold">
                    Featured
                  </span>
                  <CategoryBadge category={featuredBlog.category} />
                </div>

                <Link to={`/blogs/${featuredBlog.id}`} state={{ blog: featuredBlog }}>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 group-hover:text-brand-700 leading-snug tracking-tight transition-colors">
                    {featuredBlog.title}
                  </h2>
                </Link>

                <p className="text-sm sm:text-base text-slate-600 line-clamp-3 leading-relaxed">
                  {featuredBlog.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatDate(featuredBlog.created_at)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {estimateReadTime(featuredBlog.content)}
                  </span>
                </div>

                <div className="pt-1">
                  <Link
                    to={`/blogs/${featuredBlog.id}`}
                    state={{ blog: featuredBlog }}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-brand-600/20 hover:bg-brand-700 transition-all group/cta"
                  >
                    Read featured story
                    <ArrowRight
                      className="h-4 w-4 group-hover/cta:translate-x-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gridBlogs.map((blog) => (
              <article
                key={blog.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-lg hover:border-brand-200 transition-all duration-300 group"
              >
                <Link
                  to={`/blogs/${blog.id}`}
                  state={{ blog }}
                  className="block aspect-video bg-slate-100 overflow-hidden"
                >
                  {blog.image_url ? (
                    <img
                      src={blog.image_url}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                      No cover image
                    </div>
                  )}
                </Link>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <CategoryBadge
                      category={blog.category}
                      onClick={() => {
                        setCategory(blog.category);
                        setPage(1);
                      }}
                    />
                    <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {estimateReadTime(blog.content)}
                    </span>
                  </div>

                  <Link to={`/blogs/${blog.id}`} state={{ blog }}>
                    <h2 className="text-lg font-semibold text-slate-900 group-hover:text-brand-700 line-clamp-2 leading-snug transition-colors">
                      {blog.title}
                    </h2>
                  </Link>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1 leading-relaxed">
                    {blog.description}
                  </p>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(blog.created_at)}
                    </span>
                    <Link
                      to={`/blogs/${blog.id}`}
                      state={{ blog }}
                      className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 group/link"
                    >
                      Read article
                      <ArrowRight
                        className="h-4 w-4 group-hover/link:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-sm text-slate-600 text-center sm:text-left">
                Showing <span className="font-medium text-slate-900">{blogs.length}</span> of{' '}
                <span className="font-medium text-slate-900">{total}</span> articles (Page {page} of{' '}
                {totalPages})
              </p>
              <div className="flex items-center justify-between sm:justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
