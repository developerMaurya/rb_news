import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, JobItem, QueryParams } from '../types';

export const jobsApi = {
  getJobs: async (params?: QueryParams): Promise<ApiResponse<JobItem[]>> => {
    const response = await apiClient.post<ApiResponse<JobItem[]>>(
      `${API_ENDPOINTS.JOBS}/list`,
      params || {},
    );
    return response.data;
  },

  getJobBySlug: async (slug: string): Promise<ApiResponse<JobItem>> => {
    const response = await apiClient.post<ApiResponse<JobItem>>(
      `${API_ENDPOINTS.JOBS}/by-slug`,
      { slug },
    );
    return response.data;
  },

  getJobById: async (id: string): Promise<ApiResponse<JobItem>> => {
    const response = await apiClient.post<ApiResponse<JobItem>>(
      `${API_ENDPOINTS.JOBS}/by-id`,
      { id },
    );
    return response.data;
  },
};
