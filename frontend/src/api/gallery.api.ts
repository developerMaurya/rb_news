import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, GalleryItem, QueryParams } from '../types';

export const galleryApi = {
  getGalleries: async (params?: QueryParams): Promise<ApiResponse<GalleryItem[]>> => {
    const response = await apiClient.post<ApiResponse<GalleryItem[]>>(
      `${API_ENDPOINTS.GALLERIES}/list`,
      params || {},
    );
    return response.data;
  },

  getGalleryBySlug: async (slug: string): Promise<ApiResponse<GalleryItem>> => {
    const response = await apiClient.post<ApiResponse<GalleryItem>>(
      `${API_ENDPOINTS.GALLERIES}/by-slug`,
      { slug },
    );
    return response.data;
  },

  getGalleryById: async (id: string): Promise<ApiResponse<GalleryItem>> => {
    const response = await apiClient.post<ApiResponse<GalleryItem>>(
      `${API_ENDPOINTS.GALLERIES}/by-id`,
      { id },
    );
    return response.data;
  },
};
