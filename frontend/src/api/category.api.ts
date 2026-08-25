import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, CategoryItem, NewsItem, QueryParams } from '../types';

export const categoryApi = {
  getCategories: async (_params?: QueryParams): Promise<ApiResponse<CategoryItem[]>> => {
    const response = await apiClient.get<ApiResponse<CategoryItem[]>>('/public/categories');
    return response.data;
  },

  getCategoryBySlug: async (slug: string): Promise<ApiResponse<CategoryItem>> => {
    const response = await apiClient.post<ApiResponse<CategoryItem>>(
      API_ENDPOINTS.CATEGORIES.BY_SLUG,
      { slug },
    );
    return response.data;
  },

  getCategoryNews: async (slug: string, params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      `${API_ENDPOINTS.CATEGORIES.BASE}/${slug}/news`,
      params || {},
    );
    return response.data;
  },

  createCategory: async (payload: Partial<CategoryItem>): Promise<ApiResponse<CategoryItem>> => {
    const response = await apiClient.post<ApiResponse<CategoryItem>>(
      API_ENDPOINTS.CATEGORIES.CREATE,
      payload,
    );
    return response.data;
  },

  updateCategory: async (payload: Partial<CategoryItem> & { id: string }): Promise<ApiResponse<CategoryItem>> => {
    const response = await apiClient.post<ApiResponse<CategoryItem>>(
      API_ENDPOINTS.CATEGORIES.UPDATE,
      payload,
    );
    return response.data;
  },

  deleteCategory: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(API_ENDPOINTS.CATEGORIES.DELETE, {
      id,
    });
    return response.data;
  },
};
