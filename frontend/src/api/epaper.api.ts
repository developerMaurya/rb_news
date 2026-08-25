import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, EPaper, QueryParams } from '../types';

export const epaperApi = {
  getEpapers: async (params?: QueryParams): Promise<ApiResponse<EPaper[]>> => {
    const response = await apiClient.post<ApiResponse<EPaper[]>>(
      `${API_ENDPOINTS.EPAPER}/list`,
      params || {},
    );
    return response.data;
  },

  getLatestEpaper: async (): Promise<ApiResponse<EPaper>> => {
    const response = await apiClient.post<ApiResponse<EPaper>>(
      `${API_ENDPOINTS.EPAPER}/latest`,
    );
    return response.data;
  },

  getEpaperByDate: async (date: string): Promise<ApiResponse<EPaper>> => {
    const response = await apiClient.post<ApiResponse<EPaper>>(
      `${API_ENDPOINTS.EPAPER}/by-date`,
      { date },
    );
    return response.data;
  },

  getEpaperById: async (id: string): Promise<ApiResponse<EPaper>> => {
    const response = await apiClient.post<ApiResponse<EPaper>>(
      `${API_ENDPOINTS.EPAPER}/by-id`,
      { id },
    );
    return response.data;
  },

  autoGenerateEpaper: async (payload?: { editionName?: string; date?: string; city?: string }): Promise<ApiResponse<EPaper>> => {
    const response = await apiClient.post<ApiResponse<EPaper>>(
      `${API_ENDPOINTS.EPAPER}/auto-generate`,
      payload || {},
    );
    return response.data;
  },
};
