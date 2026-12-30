import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ArrowLeft, Calendar, Check, Clock, Edit3, Share2, Trash2 } from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Button } from '../../../components/common/Button';
import { CategoryBadge } from '../../../components/common/CategoryBadge';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { Spinner } from '../../../components/common/Spinner';
import { useToast } from '../../../components/common/ToastContext';
import { normalizeApiError } from '../../../services/error-handler';
import { estimateReadTime, formatDate } from '../../../utils/formatters';
import { useAuthStore } from '../../auth/store/auth.store';
import { blogService } from '../services/blog.service';
import type { Blog } from '../types/blog.types';

export function BlogDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { isAuthenticated } = useAuthStore();

  const stateBlog = (location.state as { blog?: Blog } | null)?.blog;
  const initialBlog = stateBlog && stateBlog.id === id ? stateBlog : null;

  const [blog, setBlog] = useState<Blog | null>(initialBlog);
  const [isLoading, setIsLoading] = useState(!initialBlog);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (initialBlog) {
      setBlog(initialBlog);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const loadBlog = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await blogService.getBlogById(id, controller.signal);
        if (!controller.signal.aborted) setBlog(result);
      } catch (err) {
        if (!controller.signal.aborted) setError(normalizeApiError(err).message);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };
    void loadBlog();
    return () => {
      controller.abort();
    };
  }, [id, initialBlog]);

  const handleDelete = async () => {
    if (!blog) return;
    setIsDeleting(true);
    try {
      const message = await blogService.deleteBlog(blog.id);
      showToast(message, 'success');
      navigate('/admin/blogs', { replace: true });
    } catch (err) {
      showToast(normalizeApiError(err).message, 'error');
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const handleCopyPublicLink = async () => {
    if (!blog) return;
    try {
      const publicUrl = `${window.location.origin}/blogs/${blog.id}`;
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      showToast('Public link copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not copy link.', 'error');
    }
  };

  if (isLoading) {
    return <Spinner label="Loading blog..." />;
  }

  if (error || !blog) {
    return (
      <div className="space-y-4">
        <Link
          to="/admin/blogs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to blogs
        </Link>
        <Alert
          variant="error"
          message={error ?? "Sorry, we couldn't find this blog. It may have been removed."}
        />
      </div>
    );
  }

  const sanitizedHtml = DOMPurify.sanitize(blog.content);

  return (
    <div className="max-w-[760px] mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/blogs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to blogs
        </Link>

        {isAuthenticated && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={
                copied ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Share2 className="h-4 w-4" />
                )
              }
              onClick={handleCopyPublicLink}
            >
              {copied ? 'Copied' : 'Copy link'}
            </Button>
            <Link to={`/admin/blogs/${blog.id}/edit`} state={{ blog }}>
              <Button variant="secondary" size="sm" leftIcon={<Edit3 className="h-4 w-4" />}>
                Edit
              </Button>
            </Link>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setShowDeleteDialog(true)}
            >
              Delete
            </Button>
          </div>
        )}
      </div>

      <article className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        {blog.image_url && (
          <div className="aspect-video w-full bg-slate-100 overflow-hidden">
            <img src={blog.image_url} alt={blog.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="p-5 sm:p-8 lg:p-10 space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <CategoryBadge category={blog.category} size="md" />
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {estimateReadTime(blog.content)}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight break-words">
              {blog.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed break-words">
              {blog.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-3 text-sm text-slate-500 border-b border-slate-200 pb-5">
              {blog.author && (
                <span className="inline-flex items-center gap-2 font-medium text-slate-700 capitalize">
                  <span className="h-7 w-7 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold uppercase">
                    {blog.author.username.slice(0, 1)}
                  </span>
                  {blog.author.username}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {formatDate(blog.created_at)}
              </span>
            </div>
          </div>

          <div className="rich-content" dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
        </div>
      </article>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete this blog?"
        message={`Are you sure you want to permanently delete "${blog.title}"? This action cannot be undone.`}
        confirmLabel="Yes, delete blog"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
