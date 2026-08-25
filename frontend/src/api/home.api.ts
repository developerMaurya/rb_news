import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, QueryParams } from '../types';

export const homeApi = {
  getHomepageData: async (filter?: any, pagination?: any): Promise<ApiResponse<any>> => {
    const payload = {
      filter: filter || {},
      pagination: pagination || { page: 1, limit: 20 },
    };
    const response = await apiClient.post<ApiResponse<any>>('/public/home', payload);
    return response.data;
  },
};
