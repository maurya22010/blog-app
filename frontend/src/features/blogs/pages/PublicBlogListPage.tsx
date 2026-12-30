import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Button } from '../../../components/common/Button';
import { EmptyState } from '../../../components/common/EmptyState';
import { Spinner } from '../../../components/common/Spinner';
import { SelectInput } from '../../../components/forms/SelectInput';
import { TextInput } from '../../../components/forms/TextInput';
import { BLOG_CATEGORIES, SORT_OPTIONS } from '../../../constants';
import { normalizeApiError } from '../../../services/error-handler';
import { formatDate } from '../../../utils/formatters';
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

  return (
    <div className="space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight">
          Insights &amp; Stories
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Thoughtful guides, practical tutorials, and fresh perspectives across technology, design,
          and productivity.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3">
        <div className="sm:col-span-2 md:col-span-6 relative">
          <Search
            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <TextInput
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search articles by title..."
            aria-label="Search articles by title"
            className="pl-9"
          />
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

      {error && <Alert variant="error" message={error} />}

      {isLoading ? (
        <Spinner label="Loading articles..." />
      ) : blogs.length === 0 ? (
        <EmptyState
          title="No articles found"
          description={
            search || category !== 'All'
              ? 'Try adjusting your search or category filter.'
              : 'No blog posts have been published yet. Check back soon!'
          }
          action={
            search || category !== 'All' ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchInput('');
                  setSearch('');
                  setCategory('All');
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <article
                key={blog.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow group"
              >
                <Link
                  to={`/blog-detail/${blog.id}`}
                  state={{ blog }}
                  className="block aspect-video bg-slate-100 overflow-hidden"
                >
                  {blog.image_url ? (
                    <img
                      src={blog.image_url}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                      No cover image
                    </div>
                  )}
                </Link>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                      {blog.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(blog.created_at)}
                    </span>
                  </div>

                  <Link to={`/blog-detail/${blog.id}`} state={{ blog }}>
                    <h2 className="text-lg font-semibold text-slate-900 group-hover:text-brand-700 line-clamp-2 leading-snug">
                      {blog.title}
                    </h2>
                  </Link>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1">
                    {blog.description}
                  </p>

                  <Link
                    to={`/blog-detail/${blog.id}`}
                    state={{ blog }}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
                  >
                    Read article
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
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
        </>
      )}
    </div>
  );
}
