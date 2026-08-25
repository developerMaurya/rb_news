import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, SchemeItem, QueryParams } from '../types';

export const schemesApi = {
  getSchemes: async (params?: QueryParams): Promise<ApiResponse<SchemeItem[]>> => {
    const response = await apiClient.post<ApiResponse<SchemeItem[]>>(
      `${API_ENDPOINTS.SCHEMES}/list`,
      params || {},
    );
    return response.data;
  },

  getSchemeBySlug: async (slug: string): Promise<ApiResponse<SchemeItem>> => {
    const response = await apiClient.post<ApiResponse<SchemeItem>>(
      `${API_ENDPOINTS.SCHEMES}/by-slug`,
      { slug },
    );
    return response.data;
  },

  getSchemeById: async (id: string): Promise<ApiResponse<SchemeItem>> => {
    const response = await apiClient.post<ApiResponse<SchemeItem>>(
      `${API_ENDPOINTS.SCHEMES}/by-id`,
      { id },
    );
    return response.data;
  },
};
