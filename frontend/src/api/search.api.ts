import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, QueryParams } from '../types';

export interface SearchResponseData {
  query?: string;
  total: number;
  page: number;
  limit: number;
  results: {
    news?: any[];
    videos?: any[];
    galleries?: any[];
    jobs?: any[];
    schemes?: any[];
  } | any[];
}

export const searchApi = {
  performSearch: async (params?: QueryParams & { q?: string; type?: string }): Promise<ApiResponse<SearchResponseData>> => {
    const response = await apiClient.post<ApiResponse<SearchResponseData>>(
      API_ENDPOINTS.SEARCH,
      params || {},
    );
    return response.data;
  },

  getSuggestions: async (q: string): Promise<ApiResponse<string[]>> => {
    const response = await apiClient.post<ApiResponse<string[]>>(
      `${API_ENDPOINTS.SEARCH}/suggestions`,
      { q },
    );
    return response.data;
  },
};
