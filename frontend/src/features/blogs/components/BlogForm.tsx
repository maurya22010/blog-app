import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '../../../components/common/Alert';
import { Button } from '../../../components/common/Button';
import { FormField } from '../../../components/forms/FormField';
import { SelectInput } from '../../../components/forms/SelectInput';
import { TextArea } from '../../../components/forms/TextArea';
import { TextInput } from '../../../components/forms/TextInput';
import { BLOG_CATEGORIES } from '../../../constants';
import { normalizeApiError } from '../../../services/error-handler';
import { blogSchema, type BlogFormValues } from '../schemas/blog.schema';
import type { BlogPayload } from '../types/blog.types';
import { RichTextEditor } from './RichTextEditor';

interface BlogFormProps {
  defaultValues?: Partial<BlogFormValues>;
  submitLabel: string;
  onSubmit: (payload: BlogPayload) => Promise<void>;
  onCancel: () => void;
}

export function BlogForm({
  defaultValues,
  submitLabel,
  onSubmit,
  onCancel,
}: BlogFormProps) {
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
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
      className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
    >
      {formError && <Alert variant="error" message={formError} />}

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          id="category"
          label="Category"
          required
          error={errors.category?.message}
        >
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

        <FormField
          id="image_url"
          label="Cover image URL"
          error={errors.image_url?.message}
          helperText="Optional. Paste a link starting with https://"
        >
          <TextInput
            id="image_url"
            type="url"
            placeholder="https://example.com/cover.jpg"
            hasError={Boolean(errors.image_url)}
            disabled={isSubmitting}
            {...register('image_url')}
          />
        </FormField>
      </div>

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

      <FormField
        id="content"
        label="Article content"
        required
        error={errors.content?.message}
      >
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
      </FormField>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-slate-200">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
