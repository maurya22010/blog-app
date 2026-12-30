import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Spinner } from '../../../components/common/Spinner';
import { normalizeApiError } from '../../../services/error-handler';
import { formatDate } from '../../../utils/formatters';
import { blogService } from '../services/blog.service';
import type { Blog } from '../types/blog.types';

export function PublicBlogDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateBlog = (location.state as { blog?: Blog } | null)?.blog;
  const initialBlog = stateBlog && stateBlog.id === id ? stateBlog : null;

  const [blog, setBlog] = useState<Blog | null>(initialBlog);
  const [isLoading, setIsLoading] = useState(!initialBlog);
  const [error, setError] = useState<string | null>(null);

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

  if (isLoading) {
    return <Spinner label="Loading article..." />;
  }

  if (error || !blog) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to articles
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
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to articles
      </Link>

      <article className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {blog.image_url && (
          <div className="aspect-video w-full bg-slate-100 overflow-hidden">
            <img src={blog.image_url} alt={blog.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="p-5 sm:p-8 lg:p-10 space-y-6">
          <div className="space-y-3">
            <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
              {blog.category}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-tight break-words">
              {blog.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed break-words">
              {blog.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-slate-500 border-b border-slate-200 pb-5">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {formatDate(blog.created_at)}
              </span>
              {blog.author && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-4 w-4" aria-hidden="true" />
                  {blog.author.username}
                </span>
              )}
            </div>
          </div>

          <div className="rich-content" dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
        </div>
      </article>
    </div>
  );
}
