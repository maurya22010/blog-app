import { z } from 'zod';
import { BLOG_CATEGORIES } from '../../../constants';
import { stripHtml } from '../../../utils/formatters';

export const blogSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Please enter a title for your blog.')
    .min(5, 'Your title must contain at least 5 characters.')
    .max(150, 'Your title cannot exceed 150 characters.'),
  description: z
    .string()
    .trim()
    .min(1, 'Please add a short description.')
    .max(300, 'Your description cannot exceed 300 characters.'),
  content: z
    .string()
    .refine((value) => stripHtml(value).length > 0, {
      message: 'Please write some content before saving.',
    }),
  category: z
    .string()
    .trim()
    .min(1, 'Please choose a category.')
    .refine(
      (value) => (BLOG_CATEGORIES as readonly string[]).includes(value),
      'Please choose a valid category from the list.'
    ),
  image_url: z
    .string()
    .trim()
    .refine(
      (value) => {
        if (!value) return true;
        try {
          const parsed = new URL(value);
          return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
          return false;
        }
      },
      'Please enter a valid image URL starting with http:// or https://.'
    )
    .optional()
    .default(''),
});

export type BlogFormValues = z.infer<typeof blogSchema>;
