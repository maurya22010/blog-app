import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Edit3, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Button } from '../../../components/common/Button';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { EmptyState } from '../../../components/common/EmptyState';
import { Spinner } from '../../../components/common/Spinner';
import { useToast } from '../../../components/common/ToastContext';
import { SelectInput } from '../../../components/forms/SelectInput';
import { TextInput } from '../../../components/forms/TextInput';
import { BLOG_CATEGORIES, PAGE_SIZE_OPTIONS, SORT_OPTIONS } from '../../../constants';
import { normalizeApiError } from '../../../services/error-handler';
import { formatDate } from '../../../utils/formatters';
import { blogService } from '../services/blog.service';
import type { Blog } from '../types/blog.types';

export function BlogListPage() {
  const { showToast } = useToast();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<number>(10);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortKey, setSortKey] = useState('created_at:desc');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [blogToDelete, setBlogToDelete] = useState<Blog | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchBlogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const [sort, order] = sortKey.split(':') as [
      'created_at' | 'updated_at' | 'title',
      'asc' | 'desc',
    ];
    try {
      const result = await blogService.listBlogs({
        page,
        limit,
        search,
        category,
        sort,
        order,
      });
      setBlogs(result.items);
      setTotal(result.total);
      setTotalPages(result.total_pages);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, search, category, sortKey]);

  useEffect(() => {
    void fetchBlogs();
  }, [fetchBlogs]);

  const handleConfirmDelete = async () => {
    if (!blogToDelete) return;
    setIsDeleting(true);
    try {
      const message = await blogService.deleteBlog(blogToDelete.id);
      showToast(message, 'success');
      setBlogToDelete(null);
      if (blogs.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await fetchBlogs();
      }
    } catch (err) {
      showToast(normalizeApiError(err).message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Articles</h2>
          <p className="mt-1 text-sm text-slate-600">
            Search, filter, edit, and organize every article on your site.
          </p>
        </div>
        <Link to="/admin/blogs/new">
          <Button leftIcon={<Plus className="h-4 w-4" />}>New Article</Button>
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search
            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <TextInput
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by blog title..."
            aria-label="Search blogs by title"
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

        <div className="md:col-span-2">
          <SelectInput
            value={sortKey}
            onChange={(e) => {
              setSortKey(e.target.value);
              setPage(1);
            }}
            aria-label="Sort blogs"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={`${opt.sort}:${opt.order}`} value={`${opt.sort}:${opt.order}`}>
                {opt.label}
              </option>
            ))}
          </SelectInput>
        </div>

        <div className="md:col-span-2">
          <SelectInput
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            aria-label="Items per page"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} per page
              </option>
            ))}
          </SelectInput>
        </div>
      </div>

      {error && <Alert variant="error" message={error} />}

      {isLoading ? (
        <Spinner label="Loading blogs..." />
      ) : blogs.length === 0 ? (
        <EmptyState
          title="No articles found"
          description={
            search || category !== 'All'
              ? 'No articles match your current search or category filter.'
              : 'Your library is empty. Start by publishing your first article.'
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
            ) : (
              <Link to="/admin/blogs/new">
                <Button leftIcon={<Plus className="h-4 w-4" />}>New Article</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Blog
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {blogs.map((blog) => (
                  <tr key={blog.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 max-w-md">
                      <Link
                        to={`/admin/blogs/${blog.id}`}
                        className="font-semibold text-slate-900 hover:text-brand-700 line-clamp-1"
                      >
                        {blog.title}
                      </Link>
                      <p className="mt-0.5 text-sm text-slate-500 line-clamp-1">
                        {blog.description}
                      </p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                        {blog.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      {formatDate(blog.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/admin/blogs/${blog.id}`}
                          aria-label={`View ${blog.title}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/admin/blogs/${blog.id}/edit`}
                          aria-label={`Edit ${blog.title}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setBlogToDelete(blog)}
                          aria-label={`Delete ${blog.title}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50/50">
            <p className="text-sm text-slate-600">
              Showing <span className="font-medium text-slate-900">{blogs.length}</span> of{' '}
              <span className="font-medium text-slate-900">{total}</span> blogs (Page {page} of{' '}
              {totalPages})
            </p>
            <div className="flex items-center gap-2">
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
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(blogToDelete)}
        title="Delete this blog?"
        message={`Are you sure you want to permanently delete "${blogToDelete?.title ?? ''}"? This action cannot be undone.`}
        confirmLabel="Yes, delete blog"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setBlogToDelete(null)}
      />
    </div>
  );
}
