import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, NotificationItem, DeviceRegistrationPayload, NotificationPreference, QueryParams } from '../types';

export const notificationApi = {
  getNotifications: async (params?: QueryParams): Promise<ApiResponse<NotificationItem[]>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.NOTIFICATIONS}/list`,
      params || {},
    );
    const rawData = response.data?.data;
    if (rawData && !Array.isArray(rawData) && Array.isArray(rawData.notifications)) {
      return {
        ...response.data,
        data: rawData.notifications,
        unreadCount: rawData.unreadCount,
      } as any;
    }
    return response.data;
  },

  getUnreadCount: async (): Promise<ApiResponse<{ unreadCount: number }>> => {
    const response = await apiClient.post<ApiResponse<{ unreadCount: number }>>(
      `${API_ENDPOINTS.NOTIFICATIONS}/unread-count`,
    );
    return response.data;
  },

  markAsRead: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(
      `${API_ENDPOINTS.NOTIFICATIONS}/read`,
      { id, notificationId: id },
    );
    return response.data;
  },

  markAllAsRead: async (): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(
      `${API_ENDPOINTS.NOTIFICATIONS}/read-all`,
    );
    return response.data;
  },

  registerDevice: async (payload: DeviceRegistrationPayload): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.NOTIFICATIONS}/devices`,
      payload,
    );
    return response.data;
  },

  registerGuestDevice: async (payload: DeviceRegistrationPayload): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.NOTIFICATIONS}/devices/guest`,
      payload,
    );
    return response.data;
  },

  getPreferences: async (): Promise<ApiResponse<NotificationPreference>> => {
    const response = await apiClient.post<ApiResponse<NotificationPreference>>(
      `${API_ENDPOINTS.NOTIFICATIONS}/preferences`,
    );
    return response.data;
  },

  sendNotification: async (payload: {
    title: string;
    body: string;
    type?: string;
    audience?: string;
    category?: string;
    state?: string;
    district?: string;
    userIds?: string[];
    deepLink?: any;
  }): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.NOTIFICATIONS}/send`,
      payload,
    );
    return response.data;
  },
  deleteNotification: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(
      `${API_ENDPOINTS.NOTIFICATIONS}/delete`,
      { id },
    );
    return response.data;
  },
  updatePreferences: async (payload: NotificationPreference): Promise<ApiResponse<NotificationPreference>> => {
    const response = await apiClient.post<ApiResponse<NotificationPreference>>(
      `${API_ENDPOINTS.NOTIFICATIONS}/preferences/update`,
      payload,
    );
    return response.data;
  },
};
