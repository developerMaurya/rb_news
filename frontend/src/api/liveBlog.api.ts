import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, LiveBlog, LiveBlogPost, QueryParams } from '../types';

export const liveBlogApi = {
  getLiveBlogs: async (params?: QueryParams): Promise<ApiResponse<LiveBlog[]>> => {
    const response = await apiClient.post<ApiResponse<LiveBlog[]>>(
      `${API_ENDPOINTS.LIVE_BLOGS}/list`,
      params || {},
    );
    return response.data;
  },

  getLiveBlogBySlug: async (slug: string): Promise<ApiResponse<LiveBlog>> => {
    const response = await apiClient.post<ApiResponse<LiveBlog>>(
      `${API_ENDPOINTS.LIVE_BLOGS}/by-slug`,
      { slug },
    );
    return response.data;
  },

  getLiveBlogById: async (id: string): Promise<ApiResponse<LiveBlog>> => {
    const response = await apiClient.post<ApiResponse<LiveBlog>>(
      `${API_ENDPOINTS.LIVE_BLOGS}/by-id`,
      { id },
    );
    return response.data;
  },

  getLiveBlogPosts: async (id: string, params?: QueryParams & { sort?: 'latest' | 'oldest' }): Promise<ApiResponse<LiveBlogPost[]>> => {
    const response = await apiClient.post<ApiResponse<LiveBlogPost[]>>(
      `${API_ENDPOINTS.LIVE_BLOGS}/posts/list`,
      { id, ...params },
    );
    return response.data;
  },
};
