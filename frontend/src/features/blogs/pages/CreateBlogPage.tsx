import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '../../../components/common/ToastContext';
import { BlogForm } from '../components/BlogForm';
import { blogService } from '../services/blog.service';
import type { BlogPayload } from '../types/blog.types';

export function CreateBlogPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSubmit = async (payload: BlogPayload) => {
    const { blog, message } = await blogService.createBlog(payload);
    showToast(message, 'success');
    navigate(`/admin/blogs/${blog.id}`, { replace: true });
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/blogs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to articles
        </Link>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          New Article
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Add a cover image, pick a category, and write your story below.
        </p>
      </div>

      <BlogForm
        submitLabel="Publish article"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/admin/blogs')}
      />
    </div>
  );
}
