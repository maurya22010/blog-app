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
    navigate(`/blogs/${blog.id}`, { replace: true });
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/blogs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to blogs
        </Link>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          Create a new blog
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Write your article using the editor below and save when you are ready.
        </p>
      </div>

      <BlogForm
        submitLabel="Publish blog"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/blogs')}
      />
    </div>
  );
}
