export interface BlogAuthorSummary {
  id: string;
  username: string;
}

export interface Blog {
  id: string;
  title: string;
  description: string;
  content: string;
  category: string;
  image_url: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  author?: BlogAuthorSummary | null;
}

export interface PaginatedBlogs {
  items: Blog[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface BlogQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  sort?: 'created_at' | 'updated_at' | 'title';
  order?: 'asc' | 'desc';
}

export interface BlogPayload {
  title: string;
  description: string;
  content: string;
  category: string;
  image_url: string | null;
}
