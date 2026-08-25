import { apiClient } from './client';
import { ApiResponse, QueryParams } from '../types';

export interface NewsletterSubscriberItem {
  id?: string;
  _id?: string;
  email: string;
  source?: string;
  status?: string;
  createdAt?: string;
}

export const newsletterApi = {
  subscribe: async (email: string): Promise<ApiResponse<NewsletterSubscriberItem>> => {
    const response = await apiClient.post<ApiResponse<NewsletterSubscriberItem>>('/newsletter/subscribe', { email });
    return response.data;
  },

  getSubscribers: async (params?: QueryParams): Promise<ApiResponse<NewsletterSubscriberItem[]>> => {
    const response = await apiClient.post<ApiResponse<NewsletterSubscriberItem[]>>('/newsletter/list', params || {});
    return response.data;
  },

  deleteSubscriber: async (id: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('/newsletter/delete', { id });
    return response.data;
  },
};
