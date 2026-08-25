import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import {
  ApiResponse,
  NewsItem,
  BreakingNewsItem,
  LiveBlog,
  LiveBlogPost,
  VideoItem,
  GalleryItem,
  EPaper,
  JobItem,
  SchemeItem,
  Category,
  User,
  QueryParams,
} from '../types';

export interface DashboardHomeData {
  totalNews?: number;
  publishedNews?: number;
  draftNews?: number;
  pendingNews?: number;
  breakingNewsCount?: number;
  liveBlogCount?: number;
  videoCount?: number;
  galleryCount?: number;
  userCount?: number;
  jobCount?: number;
  schemeCount?: number;
  recentNews?: NewsItem[];
}

export const adminApi = {
  // Dashboard Metrics
  getDashboardHome: async (): Promise<ApiResponse<DashboardHomeData>> => {
    const response = await apiClient.post<ApiResponse<DashboardHomeData>>(`${API_ENDPOINTS.DASHBOARD}/home`);
    return response.data;
  },

  // News Editorial Workflow
  createNews: async (payload: any): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(`${API_ENDPOINTS.NEWS.BASE}/create`, payload);
    return response.data;
  },

  updateNews: async (payload: any): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(`${API_ENDPOINTS.NEWS.BASE}/update`, payload);
    return response.data;
  },

  submitNews: async (id: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(`${API_ENDPOINTS.NEWS.BASE}/submit`, { id, newsId: id });
    return response.data;
  },

  approveNews: async (id: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(`${API_ENDPOINTS.NEWS.BASE}/approve`, { id, newsId: id });
    return response.data;
  },

  rejectNews: async (id: string, reason?: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(`${API_ENDPOINTS.NEWS.BASE}/reject`, { id, newsId: id, reason });
    return response.data;
  },

  publishNews: async (id: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(`${API_ENDPOINTS.NEWS.BASE}/publish`, { id, newsId: id });
    return response.data;
  },

  unpublishNews: async (id: string): Promise<ApiResponse<NewsItem>> => {
    const response = await apiClient.post<ApiResponse<NewsItem>>(`${API_ENDPOINTS.NEWS.BASE}/unpublish`, { id, newsId: id });
    return response.data;
  },

  deleteNews: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.NEWS.BASE}/delete`, { id, newsId: id });
    return response.data;
  },

  // Breaking News
  createBreakingNews: async (payload: any): Promise<ApiResponse<BreakingNewsItem>> => {
    const response = await apiClient.post<ApiResponse<BreakingNewsItem>>(`${API_ENDPOINTS.BREAKING_NEWS}/create`, payload);
    return response.data;
  },

  updateBreakingNews: async (payload: any): Promise<ApiResponse<BreakingNewsItem>> => {
    const response = await apiClient.post<ApiResponse<BreakingNewsItem>>(`${API_ENDPOINTS.BREAKING_NEWS}/update`, payload);
    return response.data;
  },

  updateBreakingNewsStatus: async (id: string, isActive: boolean): Promise<ApiResponse<BreakingNewsItem>> => {
    const response = await apiClient.post<ApiResponse<BreakingNewsItem>>(`${API_ENDPOINTS.BREAKING_NEWS}/status`, { id, isActive });
    return response.data;
  },

  deleteBreakingNews: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.BREAKING_NEWS}/delete`, { id });
    return response.data;
  },

  // Live Blogs
  createLiveBlog: async (payload: any): Promise<ApiResponse<LiveBlog>> => {
    const response = await apiClient.post<ApiResponse<LiveBlog>>(`${API_ENDPOINTS.LIVE_BLOGS}/create`, payload);
    return response.data;
  },

  startLiveBlog: async (id: string): Promise<ApiResponse<LiveBlog>> => {
    const response = await apiClient.post<ApiResponse<LiveBlog>>(`${API_ENDPOINTS.LIVE_BLOGS}/start`, { id, liveBlogId: id });
    return response.data;
  },

  endLiveBlog: async (id: string): Promise<ApiResponse<LiveBlog>> => {
    const response = await apiClient.post<ApiResponse<LiveBlog>>(`${API_ENDPOINTS.LIVE_BLOGS}/end`, { id, liveBlogId: id });
    return response.data;
  },

  createLiveBlogPost: async (payload: any): Promise<ApiResponse<LiveBlogPost>> => {
    const response = await apiClient.post<ApiResponse<LiveBlogPost>>(`${API_ENDPOINTS.LIVE_BLOGS}/posts/create`, payload);
    return response.data;
  },

  deleteLiveBlog: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.LIVE_BLOGS}/delete`, { id, liveBlogId: id });
    return response.data;
  },

  // Media Library & Upload
  requestUploadUrl: async (payload: { filename: string; contentType: string; folder?: string }): Promise<ApiResponse<{ uploadUrl: string; mediaUrl: string; mediaId?: string }>> => {
    const response = await apiClient.post<ApiResponse<{ uploadUrl: string; mediaUrl: string; mediaId?: string }>>(`${API_ENDPOINTS.MEDIA.BASE}/upload-url`, payload);
    return response.data;
  },

  getMediaList: async (params?: QueryParams): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.post<ApiResponse<any[]>>(`${API_ENDPOINTS.MEDIA.BASE}/list`, params || {});
    return response.data;
  },

  deleteMedia: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.MEDIA.BASE}/delete`, { id });
    return response.data;
  },

  // Videos
  createVideo: async (payload: any): Promise<ApiResponse<VideoItem>> => {
    const response = await apiClient.post<ApiResponse<VideoItem>>(`${API_ENDPOINTS.VIDEOS}/create`, payload);
    return response.data;
  },

  deleteVideo: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.VIDEOS}/delete`, { id });
    return response.data;
  },

  // Galleries
  createGallery: async (payload: any): Promise<ApiResponse<GalleryItem>> => {
    const response = await apiClient.post<ApiResponse<GalleryItem>>(`${API_ENDPOINTS.GALLERIES}/create`, payload);
    return response.data;
  },

  addGalleryItem: async (galleryId: string, item: any): Promise<ApiResponse<GalleryItem>> => {
    const response = await apiClient.post<ApiResponse<GalleryItem>>(`${API_ENDPOINTS.GALLERIES}/items/add`, { galleryId, item });
    return response.data;
  },

  deleteGallery: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.GALLERIES}/delete`, { id });
    return response.data;
  },

  // E-Paper
  createEpaper: async (payload: any): Promise<ApiResponse<EPaper>> => {
    const response = await apiClient.post<ApiResponse<EPaper>>(`${API_ENDPOINTS.EPAPER}/create`, payload);
    return response.data;
  },

  deleteEpaper: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.EPAPER}/delete`, { id });
    return response.data;
  },

  // Jobs
  createJob: async (payload: any): Promise<ApiResponse<JobItem>> => {
    const response = await apiClient.post<ApiResponse<JobItem>>(`${API_ENDPOINTS.JOBS}/create`, payload);
    return response.data;
  },

  deleteJob: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.JOBS}/delete`, { id });
    return response.data;
  },

  // Schemes
  createScheme: async (payload: any): Promise<ApiResponse<SchemeItem>> => {
    const response = await apiClient.post<ApiResponse<SchemeItem>>(`${API_ENDPOINTS.SCHEMES}/create`, payload);
    return response.data;
  },

  deleteScheme: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.SCHEMES}/delete`, { id });
    return response.data;
  },

  // Categories
  createCategory: async (payload: any): Promise<ApiResponse<Category>> => {
    const response = await apiClient.post<ApiResponse<Category>>(`${API_ENDPOINTS.CATEGORIES.BASE}/create`, payload);
    return response.data;
  },

  updateCategory: async (payload: any): Promise<ApiResponse<Category>> => {
    const response = await apiClient.post<ApiResponse<Category>>(`${API_ENDPOINTS.CATEGORIES.BASE}/update`, payload);
    return response.data;
  },

  deleteCategory: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.CATEGORIES.BASE}/delete`, { id });
    return response.data;
  },

  // Users Management
  getUsers: async (params?: QueryParams): Promise<ApiResponse<User[]>> => {
    const response = await apiClient.post<ApiResponse<User[]>>(`${API_ENDPOINTS.USERS}/list`, params || {});
    return response.data;
  },

  createUser: async (payload: any): Promise<ApiResponse<User>> => {
    const response = await apiClient.post<ApiResponse<User>>(`${API_ENDPOINTS.USERS}/create`, payload);
    return response.data;
  },

  updateUser: async (userId: string, payload: any): Promise<ApiResponse<User>> => {
    const response = await apiClient.post<ApiResponse<User>>(`${API_ENDPOINTS.USERS}/update`, { userId, id: userId, ...payload });
    return response.data;
  },

  deleteUser: async (userId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.USERS}/delete`, { userId, id: userId });
    return response.data;
  },

  updateUserStatus: async (userId: string, status: string): Promise<ApiResponse<User>> => {
    const response = await apiClient.post<ApiResponse<User>>(`${API_ENDPOINTS.USERS}/status`, { userId, id: userId, status });
    return response.data;
  },

  updateUserRoles: async (userId: string, roles: string[]): Promise<ApiResponse<User>> => {
    const response = await apiClient.post<ApiResponse<User>>(`${API_ENDPOINTS.USERS}/roles`, { userId, id: userId, roles, roleCodes: roles });
    return response.data;
  },

  // Roles Management
  getRoles: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.post<ApiResponse<any[]>>('/roles/list');
    return response.data;
  },

  // --- Executive 17 Admin Modules Suite APIs ---
  getDashboardStats: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>('/admin/dashboard/stats');
    return response.data;
  },
  getDashboardNewsStats: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>('/admin/dashboard/news-stats');
    return response.data;
  },
  getDashboardUserStats: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>('/admin/dashboard/user-stats');
    return response.data;
  },
  getDashboardReporterStats: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>('/admin/dashboard/reporter-stats');
    return response.data;
  },
  getDashboardSubAdminStats: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>('/admin/dashboard/subadmin-stats');
    return response.data;
  },
  getDashboardActivityFeed: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/admin/dashboard/activity');
    return response.data;
  },

  // Reporters
  getReportersList: async (): Promise<ApiResponse<User[]>> => {
    const response = await apiClient.get<ApiResponse<User[]>>('/admin/reporters');
    return response.data;
  },
  getReporterPerformance: async (id: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>(`/admin/reporters/${id}/performance`);
    return response.data;
  },
  createReporter: async (payload: any): Promise<ApiResponse<User>> => {
    const response = await apiClient.post<ApiResponse<User>>('/admin/reporters', payload);
    return response.data;
  },

  // SubAdmins
  getSubAdminsList: async (): Promise<ApiResponse<User[]>> => {
    const response = await apiClient.get<ApiResponse<User[]>>('/admin/subadmins');
    return response.data;
  },
  getSubAdminPerformance: async (id: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>(`/admin/subadmins/${id}/performance`);
    return response.data;
  },
  createSubAdmin: async (payload: any): Promise<ApiResponse<User>> => {
    const response = await apiClient.post<ApiResponse<User>>('/admin/subadmins', payload);
    return response.data;
  },

  // Editorial Workflow
  getNewsReviewHistory: async (id: string): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(`/admin/news/${id}/review-history`);
    return response.data;
  },
  requestNewsChanges: async (id: string, changesRequested: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(`/admin/news/${id}/request-changes`, { changesRequested });
    return response.data;
  },

  // States & Districts
  getStatesList: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/admin/states');
    return response.data;
  },
  createState: async (payload: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('/admin/states', payload);
    return response.data;
  },
  getDistrictsList: async (stateId: string): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(`/admin/states/${stateId}/districts`);
    return response.data;
  },
  createDistrict: async (payload: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('/admin/districts', payload);
    return response.data;
  },

  // Tags
  getTagsList: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/admin/tags');
    return response.data;
  },
  createTag: async (payload: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('/admin/tags', payload);
    return response.data;
  },

  // Comments Governance
  getCommentsList: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/admin/comments');
    return response.data;
  },
  approveComment: async (id: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(`/admin/comments/${id}/approve`, {});
    return response.data;
  },
  rejectComment: async (id: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(`/admin/comments/${id}/reject`, {});
    return response.data;
  },
  deleteComment: async (id: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.delete<ApiResponse<any>>(`/admin/comments/${id}`);
    return response.data;
  },

  // Reports
  getReportsList: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/admin/reports');
    return response.data;
  },
  resolveReport: async (id: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(`/admin/reports/${id}/resolve`, {});
    return response.data;
  },
  dismissReport: async (id: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(`/admin/reports/${id}/reject`, {});
    return response.data;
  },

  // Notifications Dispatch
  getNotificationsList: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/admin/notifications');
    return response.data;
  },
  sendNotification: async (payload: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('/admin/notifications/send', payload);
    return response.data;
  },

  // Activity & Audit Logs
  getActivityLogs: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/admin/activity-logs');
    return response.data;
  },
  getAuditLogs: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/admin/audit-logs');
    return response.data;
  },

  // Platform Analytics
  getAnalyticsSummary: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>('/admin/analytics');
    return response.data;
  },
  getTopNewsAnalytics: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/admin/analytics/top-news');
    return response.data;
  },

  // Admin Profile
  getAdminProfile: async (): Promise<ApiResponse<User>> => {
    const response = await apiClient.get<ApiResponse<User>>('/admin/profile');
    return response.data;
  },
  updateAdminProfile: async (payload: any): Promise<ApiResponse<User>> => {
    const response = await apiClient.put<ApiResponse<User>>('/admin/profile', payload);
    return response.data;
  },
  updateAdminPassword: async (payload: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.put<ApiResponse<any>>('/admin/profile/password', payload);
    return response.data;
  },
};
