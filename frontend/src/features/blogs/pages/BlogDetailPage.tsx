import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ArrowLeft, Calendar, Edit3, Trash2, User } from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Button } from '../../../components/common/Button';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { Spinner } from '../../../components/common/Spinner';
import { useToast } from '../../../components/common/ToastContext';
import { normalizeApiError } from '../../../services/error-handler';
import { formatDate } from '../../../utils/formatters';
import { useAuthStore } from '../../auth/store/auth.store';
import { blogService } from '../services/blog.service';
import type { Blog } from '../types/blog.types';

export function BlogDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const { isAuthenticated } = useAuthStore();

    const [blog, setBlog] = useState<Blog | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (!id) return;
        let active = true;
        const loadBlog = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const result = await blogService.getBlogById(id);
                if (active) setBlog(result);
            } catch (err) {
                if (active) setError(normalizeApiError(err).message);
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void loadBlog();
        return () => {
            active = false;
        };
    }, [id]);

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
                    message={
                        error ??
                        "Sorry, we couldn't find this blog. It may have been removed."
                    }
                />
            </div>
        );
    }

    const sanitizedHtml = DOMPurify.sanitize(blog.content);

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    to="/admin/blogs"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to blogs
                </Link>

                {isAuthenticated && (
                    <div className="flex items-center gap-2">
                        <Link to={`/admin/blogs/${blog.id}/edit`}>
                            <Button
                                variant="secondary"
                                size="sm"
                                leftIcon={<Edit3 className="h-4 w-4" />}
                            >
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

            <article className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {blog.image_url && (
                    <div className="aspect-video w-full bg-slate-100 overflow-hidden">
                        <img
                            src={blog.image_url}
                            alt={blog.title}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                <div className="p-6 sm:p-10 space-y-6">
                    <div className="space-y-3">
                        <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
                            {blog.category}
                        </span>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                            {blog.title}
                        </h1>
                        <p className="text-lg text-slate-600 leading-relaxed">
                            {blog.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-slate-500 border-b border-slate-200 pb-5">
                            <span className="inline-flex items-center gap-1.5">
                                <Calendar
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                {formatDate(blog.created_at)}
                            </span>
                            {blog.author && (
                                <span className="inline-flex items-center gap-1.5 capitalize">
                                    <User
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    {blog.author.username}
                                </span>
                            )}
                        </div>
                    </div>

                    <div
                        className="rich-content"
                        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
                    />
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
