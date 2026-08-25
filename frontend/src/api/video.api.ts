import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, VideoItem, QueryParams } from '../types';

export const videoApi = {
  getVideoNewsList: async (params?: QueryParams): Promise<ApiResponse<VideoItem[]>> => {
    const response = await apiClient.post<ApiResponse<VideoItem[]>>(
      `${API_ENDPOINTS.VIDEOS}/list`,
      params || {},
    );
    return response.data;
  },

  getVideoNewsBySlug: async (slug: string): Promise<ApiResponse<VideoItem>> => {
    const response = await apiClient.post<ApiResponse<VideoItem>>(
      `${API_ENDPOINTS.VIDEOS}/by-slug`,
      { slug },
    );
    return response.data;
  },

  getVideoNewsById: async (id: string): Promise<ApiResponse<VideoItem>> => {
    const response = await apiClient.post<ApiResponse<VideoItem>>(
      `${API_ENDPOINTS.VIDEOS}/by-id`,
      { id },
    );
    return response.data;
  },
};
