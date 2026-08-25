import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import {
  ApiResponse,
  NewsItem,
  CreateNewsPayload,
  UpdateNewsPayload,
  QueryParams,
} from '../types';

export const newsApi = {
  getNewsList: async (params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      API_ENDPOINTS.NEWS.BASE,
      params || {},
    );
    return response.data;
  },

  getNews: async (params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    return newsApi.getNewsList(params);
  },

  getNewsBySlug: async (slug: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(
      API_ENDPOINTS.NEWS.BY_SLUG,
      { slug },
    );
    return response.data;
  },

  getNewsById: async (id: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(
      API_ENDPOINTS.NEWS.BY_ID,
      { id },
    );
    return response.data;
  },

  createNews: async (payload: CreateNewsPayload): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(
      API_ENDPOINTS.NEWS.CREATE,
      payload,
    );
    return response.data;
  },

  updateNews: async (payload: UpdateNewsPayload): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(
      API_ENDPOINTS.NEWS.UPDATE,
      payload,
    );
    return response.data;
  },

  submitNews: async (id: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(API_ENDPOINTS.NEWS.SUBMIT, {
      id,
    });
    return response.data;
  },

  approveNews: async (id: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(API_ENDPOINTS.NEWS.APPROVE, {
      id,
    });
    return response.data;
  },

  rejectNews: async (id: string, reason?: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(API_ENDPOINTS.NEWS.REJECT, {
      id,
      rejectionReason: reason,
    });
    return response.data;
  },

  publishNews: async (id: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(API_ENDPOINTS.NEWS.PUBLISH, {
      id,
    });
    return response.data;
  },

  unpublishNews: async (id: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(API_ENDPOINTS.NEWS.UNPUBLISH, {
      id,
    });
    return response.data;
  },

  archiveNews: async (id: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(API_ENDPOINTS.NEWS.ARCHIVE, {
      id,
    });
    return response.data;
  },

  deleteNews: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(API_ENDPOINTS.NEWS.DELETE, { id });
    return response.data;
  },

  incrementViews: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(API_ENDPOINTS.NEWS.VIEWS, { id });
    return response.data;
  },
};
