import { apiClient } from './client';
import { ApiResponse } from '../types';

export const userPortalApi = {
  // 1. User Dashboard Main Payload
  getDashboard: async (pagination?: any, filter?: any) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/dashboard', {
      pagination: pagination || { page: 1, limit: 20 },
      filter: filter || {},
    });
    return res.data;
  },

  // 2. Profile
  getProfile: async () => {
    const res = await apiClient.get<ApiResponse<any>>('/user/profile');
    return res.data;
  },
  updateProfile: async (data: any) => {
    const res = await apiClient.put<ApiResponse<any>>('/user/profile', data);
    return res.data;
  },

  // 3. Saved / Bookmark News
  saveNews: async (newsId: string) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/saved-news', { newsId });
    return res.data;
  },
  removeSavedNews: async (newsId: string) => {
    const res = await apiClient.delete<ApiResponse<any>>('/user/saved-news', { data: { newsId } });
    return res.data;
  },
  getSavedNews: async (page = 1, limit = 20) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/saved-news/list', { page, limit });
    return res.data;
  },

  // 4. Like News
  likeNews: async (newsId: string, action: 'like' | 'unlike') => {
    const res = await apiClient.post<ApiResponse<any>>('/user/news/like', { newsId, action });
    return res.data;
  },

  // 5. Comments
  addComment: async (newsId: string, comment: string) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/comments', { newsId, comment });
    return res.data;
  },
  getMyComments: async (page = 1, limit = 20) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/comments/list', { page, limit });
    return res.data;
  },
  deleteComment: async (commentId: string) => {
    const res = await apiClient.delete<ApiResponse<any>>('/user/comments', { data: { commentId } });
    return res.data;
  },

  // 6. Reading History
  addHistory: async (newsId: string) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/history', { newsId });
    return res.data;
  },
  getHistory: async (page = 1, limit = 20) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/history/list', { page, limit });
    return res.data;
  },
  clearHistory: async () => {
    const res = await apiClient.delete<ApiResponse<any>>('/user/history');
    return res.data;
  },

  // 7. Following
  follow: async (type: 'category' | 'state' | 'district' | 'reporter', targetId: string) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/follow', { type, targetId });
    return res.data;
  },
  unfollow: async (type: 'category' | 'state' | 'district' | 'reporter', targetId: string) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/unfollow', { type, targetId });
    return res.data;
  },
  getFollowing: async () => {
    const res = await apiClient.get<ApiResponse<any>>('/user/following');
    return res.data;
  },

  // 8. Notifications
  getNotifications: async (page = 1, limit = 20) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/notifications', { page, limit });
    return res.data;
  },
  markRead: async (notificationIds: string[]) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/notifications/read', { notificationIds });
    return res.data;
  },

  // 9. Settings & Category Preferences
  getSettings: async () => {
    const res = await apiClient.get<ApiResponse<any>>('/user/settings');
    return res.data;
  },
  updateSettings: async (settings: any) => {
    const res = await apiClient.put<ApiResponse<any>>('/user/settings', settings);
    return res.data;
  },
  getCategoryPreferences: async () => {
    const res = await apiClient.get<ApiResponse<any>>('/user/categories');
    return res.data;
  },
  saveCategoryPreferences: async (selectedCategories: string[]) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/category-preferences', { selectedCategories });
    return res.data;
  },

  // 10. Subscription Plans
  getPlans: async () => {
    const res = await apiClient.get<ApiResponse<any>>('/user/plans');
    return res.data;
  },
  purchasePlan: async (planId: string) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/purchase-plan', { planId });
    return res.data;
  },

  // 11. User News Requests
  submitNewsRequest: async (data: { title: string; category?: string; location?: string; shortDescription?: string; content: string; featuredImage?: string }) => {
    const res = await apiClient.post<ApiResponse<any>>('/user/news-request', data);
    return res.data;
  },
  getNewsRequests: async () => {
    const res = await apiClient.get<ApiResponse<any>>('/user/news-requests');
    return res.data;
  },
};
