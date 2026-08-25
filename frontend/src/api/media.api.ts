import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, DirectUploadResponse, MediaItem, QueryParams } from '../types';

export const mediaApi = {
  uploadDirectFile: async (payload: {
    base64Data?: string;
    fileData?: string;
    fileName?: string;
    contentType?: string;
  }): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      '/media/upload',
      payload,
    );
    return response.data;
  },

  getUploadUrl: async (payload: {
    fileName: string;
    fileType?: string;
    contentType?: string;
  }): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      API_ENDPOINTS.MEDIA.UPLOAD_URL,
      payload,
    );
    return response.data;
  },

  requestImageUploadUrl: async (payload: {
    fileName: string;
    contentType?: string;
    fileSize?: number;
    altText?: string;
    caption?: string;
    credit?: string;
  }): Promise<ApiResponse<DirectUploadResponse>> => {
    const response = await apiClient.post<ApiResponse<DirectUploadResponse>>(
      API_ENDPOINTS.MEDIA.UPLOAD_URL,
      payload,
    );
    return response.data;
  },

  requestVideoUploadUrl: async (payload: {
    fileName: string;
    contentType?: string;
    fileSize?: number;
    maxDurationSeconds?: number;
    title?: string;
    description?: string;
  }): Promise<ApiResponse<DirectUploadResponse>> => {
    const response = await apiClient.post<ApiResponse<DirectUploadResponse>>(
      API_ENDPOINTS.MEDIA.UPLOAD_URL_VIDEO,
      payload,
    );
    return response.data;
  },

  getMediaList: async (params?: QueryParams): Promise<ApiResponse<MediaItem[]>> => {
    const response = await apiClient.post<ApiResponse<MediaItem[]>>(
      API_ENDPOINTS.MEDIA.BASE,
      params || {},
    );
    return response.data;
  },

  getMediaById: async (id: string): Promise<ApiResponse<MediaItem>> => {
    const response = await apiClient.post<ApiResponse<MediaItem>>(
      API_ENDPOINTS.MEDIA.BY_ID,
      { id },
    );
    return response.data;
  },

  deleteMedia: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(API_ENDPOINTS.MEDIA.DELETE, { id });
    return response.data;
  },
};
