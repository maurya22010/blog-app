import { describe, expect, it } from 'vitest';
import { blogSchema } from './blog.schema';

describe('blogSchema validation', () => {
  it('accepts valid blog input', () => {
    const result = blogSchema.safeParse({
      title: 'Clean React Architecture',
      description: 'Learn how to structure scalable React apps with TypeScript.',
      content: '<p>Hello world content.</p>',
      category: 'Technology',
      image_url: 'https://example.com/image.png',
    });
    expect(result.success).toBe(true);
  });

  it('returns user-friendly messages for invalid fields', () => {
    const result = blogSchema.safeParse({
      title: 'Hi',
      description: '',
      content: '<p>   </p>',
      category: '',
      image_url: 'ftp://invalid-url',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issues = result.error.flatten().fieldErrors;
      expect(issues.title?.[0]).toBe('Your title must contain at least 5 characters.');
      expect(issues.description?.[0]).toBe('Please add a short description.');
      expect(issues.content?.[0]).toBe('Please write some content before saving.');
      expect(issues.category?.[0]).toBe('Please choose a category.');
      expect(issues.image_url?.[0]).toBe(
        'Please enter a valid image URL starting with http:// or https://.'
      );
    }
  });

  it('requires a cover image', () => {
    const result = blogSchema.safeParse({
      title: 'Clean React Architecture',
      description: 'Learn how to structure scalable React apps with TypeScript.',
      content: '<p>Hello world content.</p>',
      category: 'Technology',
      image_url: '',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.image_url?.[0]).toBe(
        'Please upload a cover image.'
      );
    }
  });
});
