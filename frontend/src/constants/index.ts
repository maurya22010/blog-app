export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';

export const CSRF_COOKIE_NAME = 'csrf_token';
export const CSRF_HEADER_NAME = 'X-CSRF-Token';

export const BLOG_CATEGORIES = [
  'Technology',
  'Design',
  'Business',
  'Lifestyle',
  'Tutorials',
  'News',
  'Productivity',
  'Other',
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;

export const SORT_OPTIONS = [
  { label: 'Newest first', sort: 'created_at', order: 'desc' },
  { label: 'Oldest first', sort: 'created_at', order: 'asc' },
  { label: 'Recently updated', sort: 'updated_at', order: 'desc' },
  { label: 'Title (A–Z)', sort: 'title', order: 'asc' },
  { label: 'Title (Z–A)', sort: 'title', order: 'desc' },
] as const;
