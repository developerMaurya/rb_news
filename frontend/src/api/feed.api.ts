import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, NewsItem, QueryParams } from '../types';

export const feedApi = {
  getLatestNews: async (params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      `${API_ENDPOINTS.FEED}/latest`,
      params || {},
    );
    return response.data;
  },

  getLatestFeed: async (params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    return feedApi.getLatestNews(params);
  },

  getFeaturedNews: async (params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      `${API_ENDPOINTS.FEED}/featured`,
      params || {},
    );
    return response.data;
  },

  getRelatedNews: async (id: string, limit: number = 6): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      `${API_ENDPOINTS.FEED}/related`,
      { id, limit },
    );
    return response.data;
  },

  getCategoryFeed: async (slug: string, params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      `${API_ENDPOINTS.CATEGORIES.BASE}/${slug}/news`,
      params || {},
    );
    return response.data;
  },

  getStateFeed: async (slug: string, params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      `${API_ENDPOINTS.LOCATIONS.STATES}/${slug}/news`,
      params || {},
    );
    return response.data;
  },

  getDistrictFeed: async (slug: string, params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      `${API_ENDPOINTS.LOCATIONS.DISTRICTS}/${slug}/news`,
      params || {},
    );
    return response.data;
  },

  getTehsilFeed: async (slug: string, params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      `${API_ENDPOINTS.LOCATIONS.TEHSILS}/${slug}/news`,
      params || {},
    );
    return response.data;
  },
};
