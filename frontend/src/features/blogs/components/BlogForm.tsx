import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Clock, FileText, ImagePlus, Loader2, Tag, Trash2, UploadCloud } from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Button } from '../../../components/common/Button';
import { FormField } from '../../../components/forms/FormField';
import { SelectInput } from '../../../components/forms/SelectInput';
import { TextArea } from '../../../components/forms/TextArea';
import { TextInput } from '../../../components/forms/TextInput';
import { BLOG_CATEGORIES } from '../../../constants';
import { normalizeApiError } from '../../../services/error-handler';
import { countWords, estimateReadTime } from '../../../utils/formatters';
import { blogSchema, type BlogFormValues } from '../schemas/blog.schema';
import { blogService } from '../services/blog.service';
import type { BlogPayload } from '../types/blog.types';
import { RichTextEditor } from './RichTextEditor';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface BlogFormProps {
  defaultValues?: Partial<BlogFormValues>;
  submitLabel: string;
  onSubmit: (payload: BlogPayload) => Promise<void>;
  onCancel: () => void;
}

export function BlogForm({ defaultValues, submitLabel, onSubmit, onCancel }: BlogFormProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BlogFormValues>({
    resolver: zodResolver(blogSchema),
    defaultValues: {
      title: defaultValues?.title ?? '',
      description: defaultValues?.description ?? '',
      content: defaultValues?.content ?? '',
      category: defaultValues?.category ?? '',
      image_url: defaultValues?.image_url ?? '',
    },
  });

  const descriptionValue = watch('description') || '';
  const contentValue = watch('content') || '';
  const imageUrlValue = watch('image_url') || '';
  const wordCount = countWords(contentValue);
  const readTimeLabel = estimateReadTime(contentValue);

  const handleImageFile = async (file: File) => {
    clearErrors('image_url');

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('image_url', {
        message: 'Please upload a valid image file (JPG, PNG, WebP, or GIF).',
      });
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError('image_url', {
        message: 'Your image must be 5 MB or smaller.',
      });
      return;
    }

    setIsUploadingImage(true);
    try {
      const uploadedUrl = await blogService.uploadImage(file);
      setValue('image_url', uploadedUrl, { shouldValidate: true, shouldDirty: true });
    } catch (err) {
      const normalized = normalizeApiError(err);
      setError('image_url', { message: normalized.message });
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void handleImageFile(file);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (isSubmitting || isUploadingImage) return;
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleImageFile(file);
    }
  };

  const handleRemoveImage = () => {
    setValue('image_url', '', { shouldValidate: true, shouldDirty: true });
    clearErrors('image_url');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFormSubmit = async (values: BlogFormValues) => {
    setFormError(null);
    const payload: BlogPayload = {
      title: values.title.trim(),
      description: values.description.trim(),
      content: values.content,
      category: values.category,
      image_url: values.image_url?.trim() || null,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      const normalized = normalizeApiError(err);
      if (normalized.fieldErrors) {
        Object.entries(normalized.fieldErrors).forEach(([field, message]) => {
          if (
            field === 'title' ||
            field === 'description' ||
            field === 'content' ||
            field === 'category' ||
            field === 'image_url'
          ) {
            setError(field, { message });
          }
        });
      }
      setFormError(normalized.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="w-full space-y-6 animate-fade-in"
    >
      {formError && <Alert variant="error" message={formError} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Content Column */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 lg:p-8 space-y-6">
          <FormField
            id="title"
            label="Blog title"
            required
            error={errors.title?.message}
            helperText="Choose a clear title between 5 and 150 characters."
          >
            <TextInput
              id="title"
              placeholder="e.g., How to Build a Clean React Architecture"
              hasError={Boolean(errors.title)}
              disabled={isSubmitting}
              {...register('title')}
            />
          </FormField>

          <FormField
            id="description"
            label="Short description"
            required
            error={errors.description?.message}
            helperText={`${descriptionValue.length}/300 characters`}
          >
            <TextArea
              id="description"
              rows={3}
              placeholder="Write a brief summary of what readers will learn..."
              hasError={Boolean(errors.description)}
              disabled={isSubmitting}
              {...register('description')}
            />
          </FormField>

          <FormField id="content" label="Article content" required error={errors.content?.message}>
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  value={field.value}
                  onChange={field.onChange}
                  hasError={Boolean(errors.content)}
                  disabled={isSubmitting}
                />
              )}
            />
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {readTimeLabel}
              </span>
            </div>
          </FormField>
        </div>

        {/* Right Sidebar Column */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">
          {/* Category Card */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-subtle p-5 sm:p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#111827] flex items-center gap-2">
              <Tag className="h-4 w-4 text-[#5145E5]" aria-hidden="true" />
              Publishing details
            </h3>
            <FormField id="category" label="Category" required error={errors.category?.message}>
              <SelectInput
                id="category"
                hasError={Boolean(errors.category)}
                disabled={isSubmitting}
                {...register('category')}
              >
                <option value="">Choose a category...</option>
                {BLOG_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </SelectInput>
            </FormField>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="font-medium text-[#64748B]">Status</span>
              <span className="inline-flex items-center rounded-full bg-[#DCFCE7] text-[#16A34A] px-2.5 py-0.5 font-semibold">
                Published on save
              </span>
            </div>
          </div>

          {/* Cover Image Card */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-subtle p-5 sm:p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#111827] flex items-center gap-2">
              <ImagePlus className="h-4 w-4 text-[#5145E5]" aria-hidden="true" />
              Media
            </h3>
            <FormField
              id="image_upload"
              label="Cover image"
              required
              error={errors.image_url?.message}
              helperText="Required. JPG, PNG, WebP, or GIF (max 5 MB)."
            >
              <input
                ref={fileInputRef}
                id="image_upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                disabled={isSubmitting || isUploadingImage}
                className="sr-only"
              />

              {imageUrlValue ? (
                <div className="rounded-lg border border-slate-200 overflow-hidden bg-slate-100">
                  <div className="aspect-video w-full bg-slate-900/5 overflow-hidden">
                    <img
                      src={imageUrlValue}
                      alt="Uploaded blog cover preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="px-3 py-2.5 flex items-center justify-between gap-2 bg-white border-t border-slate-200">
                    <button
                      type="button"
                      disabled={isSubmitting || isUploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700 disabled:opacity-50"
                    >
                      <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                      Replace image
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting || isUploadingImage}
                      onClick={handleRemoveImage}
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => {
                    if (!isSubmitting && !isUploadingImage) {
                      fileInputRef.current?.click();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (
                      (e.key === 'Enter' || e.key === ' ') &&
                      !isSubmitting &&
                      !isUploadingImage
                    ) {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`aspect-video flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors ${
                    errors.image_url
                      ? 'border-red-400 bg-red-50/40'
                      : isDragging
                        ? 'border-brand-500 bg-brand-50'
                        : 'border-slate-300 bg-slate-50 hover:border-brand-400 hover:bg-brand-50/40'
                  } ${isSubmitting || isUploadingImage ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  {isUploadingImage ? (
                    <>
                      <Loader2
                        className="h-6 w-6 animate-spin text-brand-600 mb-2"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-medium text-slate-700">Uploading image...</p>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="h-7 w-7 text-slate-400 mb-2" aria-hidden="true" />
                      <p className="text-sm font-medium text-slate-700">
                        Click to upload or drag &amp; drop
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Recommended: 16:9 ratio (1200 × 675)
                      </p>
                    </>
                  )}
                </div>
              )}
            </FormField>
          </div>

          {/* Actions Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
            <Button
              variant="secondary"
              onClick={onCancel}
              disabled={isSubmitting || isUploadingImage}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              disabled={isUploadingImage}
              className="w-full sm:w-auto"
            >
              {isSubmitting ? 'Saving...' : submitLabel}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
