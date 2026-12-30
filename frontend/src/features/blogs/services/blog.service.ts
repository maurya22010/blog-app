import { apiClient } from '../../../services/api-client';
import type { ApiResponse } from '../../../types/api';
import type { Blog, BlogPayload, BlogQueryParams, PaginatedBlogs } from '../types/blog.types';

export const blogService = {
  async listBlogs(params: BlogQueryParams = {}, signal?: AbortSignal): Promise<PaginatedBlogs> {
    const query: Record<string, string | number> = {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      sort: params.sort ?? 'created_at',
      order: params.order ?? 'desc',
    };
    if (params.search?.trim()) {
      query.search = params.search.trim();
    }
    if (params.category && params.category !== 'All') {
      query.category = params.category;
    }

    const { data } = await apiClient.get<ApiResponse<PaginatedBlogs>>('/blogs', {
      params: query,
      signal,
    });
    return data.data;
  },

  async getBlogById(id: string, signal?: AbortSignal): Promise<Blog> {
    const { data } = await apiClient.get<ApiResponse<Blog>>(`/blogs/${id}`, { signal });
    return data.data;
  },

  async createBlog(payload: BlogPayload): Promise<{ blog: Blog; message: string }> {
    const { data } = await apiClient.post<ApiResponse<Blog>>('/blogs', payload);
    return { blog: data.data, message: data.message };
  },

  async updateBlog(id: string, payload: BlogPayload): Promise<{ blog: Blog; message: string }> {
    const { data } = await apiClient.put<ApiResponse<Blog>>(`/blogs/${id}`, payload);
    return { blog: data.data, message: data.message };
  },

  async deleteBlog(id: string): Promise<string> {
    const { data } = await apiClient.delete<ApiResponse<null>>(`/blogs/${id}`);
    return data.message;
  },

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post<ApiResponse<{ image_url: string }>>(
      '/blogs/upload-image',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return data.data.image_url;
  },
};
