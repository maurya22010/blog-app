import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { blogService } from '../services/blog.service';
import type { Blog } from '../types/blog.types';
import { PublicBlogDetailPage } from './PublicBlogDetailPage';

const sampleBlog: Blog = {
  id: '22222222-2222-4222-8222-222222222222',
  title: 'FastAPI and React Architecture',
  description: 'A practical overview of pairing FastAPI with React.',
  content: '<p>Hello world</p>',
  category: 'Technology',
  image_url: 'https://example.com/cover.png',
  created_by: '11111111-1111-4111-8111-111111111111',
  author: {
    id: '11111111-1111-4111-8111-111111111111',
    username: 'admin',
  },
  created_at: '2026-12-30T00:00:00Z',
  updated_at: '2026-12-30T00:00:00Z',
};

describe('PublicBlogDetailPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('reuses blog from route state without calling getBlogById', () => {
    const spy = vi.spyOn(blogService, 'getBlogById');

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: `/blog-detail/${sampleBlog.id}`, state: { blog: sampleBlog } },
        ]}
      >
        <Routes>
          <Route path="/blog-detail/:id" element={<PublicBlogDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: sampleBlog.title })).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it('fetches blog via API with AbortSignal when route state is absent', async () => {
    const spy = vi.spyOn(blogService, 'getBlogById').mockResolvedValue(sampleBlog);

    render(
      <MemoryRouter initialEntries={[`/blog-detail/${sampleBlog.id}`]}>
        <Routes>
          <Route path="/blog-detail/:id" element={<PublicBlogDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: sampleBlog.title })).toBeInTheDocument();
    });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(sampleBlog.id, expect.any(AbortSignal));
  });
});
