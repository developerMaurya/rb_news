import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse } from '../types';

export const commentApi = {
  getNewsComments: async (newsId: string): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(
      `${API_ENDPOINTS.NEWS.BASE}/${newsId}/comments`,
    );
    return response.data;
  },

  addComment: async (newsId: string, payload: { content: string; authorName?: string; rating?: number }): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.NEWS.BASE}/${newsId}/comments`,
      payload,
    );
    return response.data;
  },

  updateComment: async (commentId: string, content: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.put<ApiResponse<any>>(
      `/comments/${commentId}`,
      { content },
    );
    return response.data;
  },

  deleteComment: async (commentId: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.delete<ApiResponse<any>>(
      `/comments/${commentId}`,
    );
    return response.data;
  },
};
