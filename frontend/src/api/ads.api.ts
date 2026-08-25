import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, AdItem, AdPlacement, QueryParams } from '../types';

export const adsApi = {
  getAds: async (placementCode?: string, params?: QueryParams): Promise<ApiResponse<AdItem[]>> => {
    const response = await apiClient.post<ApiResponse<AdItem[]>>(
      API_ENDPOINTS.ADS,
      placementCode ? { placementCode, ...params } : params || {},
    );
    return response.data;
  },

  getPlacements: async (): Promise<ApiResponse<AdPlacement[]>> => {
    const response = await apiClient.post<ApiResponse<AdPlacement[]>>(
      API_ENDPOINTS.AD_PLACEMENTS,
    );
    return response.data;
  },

  createAd: async (payload: any): Promise<ApiResponse<AdItem>> => {
    const response = await apiClient.post<ApiResponse<AdItem>>(
      `${API_ENDPOINTS.ADS}/create`,
      payload,
    );
    return response.data;
  },

  updateAd: async (payload: any): Promise<ApiResponse<AdItem>> => {
    const response = await apiClient.post<ApiResponse<AdItem>>(
      `${API_ENDPOINTS.ADS}/update`,
      payload,
    );
    return response.data;
  },

  updateAdStatus: async (id: string, isActive: boolean): Promise<ApiResponse<AdItem>> => {
    const response = await apiClient.post<ApiResponse<AdItem>>(
      `${API_ENDPOINTS.ADS}/status`,
      { id, isActive },
    );
    return response.data;
  },

  deleteAd: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(
      `${API_ENDPOINTS.ADS}/delete`,
      { id },
    );
    return response.data;
  },

  trackImpression: async (adId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(
      `${API_ENDPOINTS.ADS}/impression`,
      { id: adId },
    );
    return response.data;
  },

  trackClick: async (adId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(
      `${API_ENDPOINTS.ADS}/click`,
      { id: adId },
    );
    return response.data;
  },
};
