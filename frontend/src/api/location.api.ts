import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import {
  ApiResponse,
  StateItem,
  DistrictItem,
  TehsilItem,
  NewsItem,
  QueryParams,
} from '../types';

export const locationApi = {
  getStates: async (_params?: QueryParams): Promise<ApiResponse<StateItem[]>> => {
    const response = await apiClient.get<ApiResponse<StateItem[]>>('/public/states');
    return response.data;
  },

  getStateNews: async (slug: string, params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      API_ENDPOINTS.PUBLIC.HOME,
      { filter: { state: slug }, limit: params?.limit || 10 },
    );
    const rawData = response.data?.data;
    const items = Array.isArray(rawData) ? rawData : (rawData?.filteredNews || rawData?.latestNews || []);
    return { ...response.data, data: items };
  },

  getDistricts: async (params?: QueryParams): Promise<ApiResponse<DistrictItem[]>> => {
    const response = await apiClient.post<ApiResponse<DistrictItem[]>>(
      API_ENDPOINTS.LOCATIONS.DISTRICTS,
      params || {},
    );
    return response.data;
  },

  getDistrictNews: async (slug: string, params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      `${API_ENDPOINTS.LOCATIONS.DISTRICTS}/${slug}/news`,
      params || {},
    );
    return response.data;
  },

  getTehsils: async (params?: QueryParams): Promise<ApiResponse<TehsilItem[]>> => {
    const response = await apiClient.post<ApiResponse<TehsilItem[]>>(
      API_ENDPOINTS.LOCATIONS.TEHSILS,
      params || {},
    );
    return response.data;
  },

  getTehsilNews: async (slug: string, params?: QueryParams): Promise<ApiResponse<NewsItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsItem[]>>(
      `${API_ENDPOINTS.LOCATIONS.TEHSILS}/${slug}/news`,
      params || {},
    );
    return response.data;
  },
};
