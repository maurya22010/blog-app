import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ArrowLeft, Bookmark, Calendar, Check, Clock, Share2 } from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { CategoryBadge } from '../../../components/common/CategoryBadge';
import { Spinner } from '../../../components/common/Spinner';
import { normalizeApiError } from '../../../services/error-handler';
import { estimateReadTime, formatDate } from '../../../utils/formatters';
import { blogService } from '../services/blog.service';
import type { Blog } from '../types/blog.types';

const BOOKMARKS_KEY = 'inkwell_bookmarks';

function readBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function PublicBlogDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateBlog = (location.state as { blog?: Blog } | null)?.blog;
  const initialBlog = stateBlog && stateBlog.id === id ? stateBlog : null;

  const [blog, setBlog] = useState<Blog | null>(initialBlog);
  const [relatedBlogs, setRelatedBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(!initialBlog);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(() => (id ? readBookmarks().includes(id) : false));

  useEffect(() => {
    setBookmarked(id ? readBookmarks().includes(id) : false);
  }, [id]);

  useEffect(() => {
    if (!blog?.category || !blog?.id) return;
    const controller = new AbortController();
    const loadRelated = async () => {
      try {
        const res = await blogService.listBlogs(
          { page: 1, limit: 4, category: blog.category, sort: 'created_at', order: 'desc' },
          controller.signal
        );
        if (!controller.signal.aborted) {
          setRelatedBlogs(res.items.filter((item) => item.id !== blog.id).slice(0, 3));
        }
      } catch {
        // Related articles are optional; silently ignore errors
      }
    };
    void loadRelated();
    return () => controller.abort();
  }, [blog?.category, blog?.id]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleToggleBookmark = () => {
    if (!id) return;
    try {
      const current = readBookmarks();
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      setBookmarked(next.includes(id));
    } catch {
      // Ignore storage errors
    }
  };

  if (isLoading) {
    return <Spinner label="Loading article..." />;
  }

  if (error || !blog) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Link
          to="/blogs"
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
    <div className="max-w-[760px] mx-auto space-y-8 animate-fade-in">
      {/* Reading Progress Bar */}
      <div
        className="fixed top-16 left-0 right-0 h-1 bg-transparent z-30 pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-brand-500 to-indigo-600 transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/blogs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to articles
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleBookmark}
            aria-pressed={bookmarked}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
              bookmarked
                ? 'bg-brand-50 border-brand-200 text-brand-700'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? 'fill-current' : ''}`} />
            {bookmarked ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                Share
              </>
            )}
          </button>
        </div>
      </div>

      <article className="bg-white rounded-2xl border border-[#E2E8F0] shadow-subtle overflow-hidden">
        {blog.image_url && (
          <div className="aspect-video w-full bg-slate-100 overflow-hidden">
            <img src={blog.image_url} alt={blog.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="p-6 sm:p-10 space-y-7">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <CategoryBadge category={blog.category} size="md" />
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {estimateReadTime(blog.content)}
              </span>
            </div>

            <h1 className="text-[32px] sm:text-[42px] font-bold text-[#111827] tracking-tight leading-[1.15] break-words">
              {blog.title}
            </h1>
            <p className="text-base sm:text-lg text-[#64748B] leading-relaxed break-words">
              {blog.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-3 text-sm text-[#64748B] border-b border-[#E2E8F0] pb-5">
              {blog.author && (
                <span className="inline-flex items-center gap-2 font-medium text-[#111827] capitalize">
                  <span className="h-7 w-7 rounded-full bg-[#EEF0FF] text-[#5145E5] flex items-center justify-center text-xs font-semibold uppercase">
                    {blog.author.username.slice(0, 1)}
                  </span>
                  {blog.author.username}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                {formatDate(blog.created_at)}
              </span>
            </div>
          </div>

          <div className="rich-content" dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
        </div>
      </article>

      {/* Related Articles */}
      {relatedBlogs.length > 0 && (
        <section className="space-y-4 pt-2">
          <h2 className="text-xl font-semibold text-[#111827] tracking-tight">Related Articles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {relatedBlogs.map((related) => (
              <Link
                key={related.id}
                to={`/blogs/${related.id}`}
                state={{ blog: related }}
                className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-subtle hover:shadow-card-hover hover:-translate-y-0.5 transition-all group flex flex-col"
              >
                <div className="aspect-video bg-slate-100 overflow-hidden">
                  {related.image_url && (
                    <img
                      src={related.image_url}
                      alt={related.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <CategoryBadge category={related.category} />
                  <h3 className="text-sm font-semibold text-[#111827] group-hover:text-[#5145E5] line-clamp-2 leading-snug transition-colors">
                    {related.title}
                  </h3>
                  <span className="mt-auto text-xs text-[#94A3B8]">
                    {estimateReadTime(related.content)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-slate-900">Enjoyed this story?</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Explore more guides and tutorials on Inkwell.
          </p>
        </div>
        <Link
          to="/blogs"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-700 transition-colors shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse all stories
        </Link>
      </div>
    </div>
  );
}
