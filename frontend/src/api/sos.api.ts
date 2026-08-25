import { apiClient } from './client';
import { ApiResponse, QueryParams } from '../types';

export interface SOSAlertItem {
  id?: string;
  _id?: string;
  senderId?: string;
  senderName: string;
  senderPhone: string;
  senderRole?: string;
  message: string;
  location?: string;
  ipAddress?: string;
  latitude?: number;
  longitude?: number;
  status: 'PENDING' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  createdAt?: string;
  updatedAt?: string;
}

export const sosApi = {
  triggerSOS: async (data: {
    message: string;
    senderName?: string;
    senderPhone?: string;
    location?: string;
    latitude?: number;
    longitude?: number;
  }): Promise<ApiResponse<SOSAlertItem>> => {
    const response = await apiClient.post<ApiResponse<SOSAlertItem>>('/sos/trigger', data);
    return response.data;
  },

  getAlerts: async (params?: QueryParams & { status?: string }): Promise<ApiResponse<SOSAlertItem[]>> => {
    const response = await apiClient.post<ApiResponse<SOSAlertItem[]>>('/sos/list', params || {});
    return response.data;
  },

  updateStatus: async (id: string, status: string): Promise<ApiResponse<SOSAlertItem>> => {
    const response = await apiClient.post<ApiResponse<SOSAlertItem>>('/sos/status', { id, status });
    return response.data;
  },
};
