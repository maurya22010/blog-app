import { apiClient } from '../../../services/api-client';
import type { ApiResponse } from '../../../types/api';
import type {
  Blog,
  BlogPayload,
  BlogQueryParams,
  PaginatedBlogs,
} from '../types/blog.types';

export const blogService = {
  async listBlogs(params: BlogQueryParams = {}): Promise<PaginatedBlogs> {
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
    });
    return data.data;
  },

  async getBlogById(id: number | string): Promise<Blog> {
    const { data } = await apiClient.get<ApiResponse<Blog>>(`/blogs/${id}`);
    return data.data;
  },

  async createBlog(payload: BlogPayload): Promise<{ blog: Blog; message: string }> {
    const { data } = await apiClient.post<ApiResponse<Blog>>('/blogs', payload);
    return { blog: data.data, message: data.message };
  },

  async updateBlog(
    id: number | string,
    payload: BlogPayload
  ): Promise<{ blog: Blog; message: string }> {
    const { data } = await apiClient.put<ApiResponse<Blog>>(`/blogs/${id}`, payload);
    return { blog: data.data, message: data.message };
  },

  async deleteBlog(id: number | string): Promise<string> {
    const { data } = await apiClient.delete<ApiResponse<null>>(`/blogs/${id}`);
    return data.message;
  },
};
