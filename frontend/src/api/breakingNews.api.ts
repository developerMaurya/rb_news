import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, BreakingNews, QueryParams } from '../types';

export const breakingNewsApi = {
  getBreakingNews: async (params?: QueryParams): Promise<ApiResponse<BreakingNews[]>> => {
    const response = await apiClient.post<ApiResponse<BreakingNews[]>>(
      API_ENDPOINTS.BREAKING_NEWS,
      params || {},
    );
    return response.data;
  },

  createBreakingNews: async (payload: Partial<BreakingNews>): Promise<ApiResponse<BreakingNews>> => {
    const response = await apiClient.post<ApiResponse<BreakingNews>>(
      `${API_ENDPOINTS.BREAKING_NEWS}/create`,
      payload,
    );
    return response.data;
  },
};
