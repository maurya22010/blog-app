import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Spinner } from '../../../components/common/Spinner';
import { useToast } from '../../../components/common/ToastContext';
import { normalizeApiError } from '../../../services/error-handler';
import { BlogForm } from '../components/BlogForm';
import { blogService } from '../services/blog.service';
import type { Blog, BlogPayload } from '../types/blog.types';

export function EditBlogPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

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

  const handleSubmit = async (payload: BlogPayload) => {
    if (!id) return;
    const { blog: updated, message } = await blogService.updateBlog(id, payload);
    showToast(message, 'success');
    navigate(`/admin/blogs/${updated.id}`, { replace: true, state: { blog: updated } });
  };

  if (isLoading) {
    return <Spinner label="Loading blog for editing..." />;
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

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={`/admin/blogs/${blog.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to article
        </Link>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Article</h2>
        <p className="mt-1 text-sm text-slate-600">
          Refine the content, update the cover image, or change the category.
        </p>
      </div>

      <BlogForm
        defaultValues={{
          title: blog.title,
          description: blog.description,
          content: blog.content,
          category: blog.category,
          image_url: blog.image_url ?? '',
        }}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/admin/blogs/${blog.id}`)}
      />
    </div>
  );
}
