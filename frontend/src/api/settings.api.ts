import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import {
  ApiResponse,
  GeneralSettings,
  BrandingSettings,
  SeoPlatformSettings,
  SystemSettings,
  MaintenanceSettings,
  IntegrationsStatus,
  HomepageSettings,
} from '../types';

export interface PublicConfig {
  siteName: string;
  siteLogo?: string;
  contactEmail?: string;
  supportPhone?: string;
  features?: Record<string, boolean>;
}

export const settingsApi = {
  getPublicConfig: async (): Promise<ApiResponse<PublicConfig>> => {
    const response = await apiClient.get<ApiResponse<PublicConfig>>(
      API_ENDPOINTS.CONFIG.PUBLIC,
    );
    return response.data;
  },

  getPlatformSettings: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      API_ENDPOINTS.PLATFORM_SETTINGS,
    );
    return response.data;
  },

  // General Settings
  getGeneralSettings: async (): Promise<ApiResponse<GeneralSettings>> => {
    const response = await apiClient.post<ApiResponse<GeneralSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/general`,
    );
    return response.data;
  },

  updateGeneralSettings: async (payload: GeneralSettings): Promise<ApiResponse<GeneralSettings>> => {
    const response = await apiClient.post<ApiResponse<GeneralSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/general/update`,
      payload,
    );
    return response.data;
  },

  // Branding Settings
  getBrandingSettings: async (): Promise<ApiResponse<BrandingSettings>> => {
    const response = await apiClient.post<ApiResponse<BrandingSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/branding`,
    );
    return response.data;
  },

  updateBrandingSettings: async (payload: BrandingSettings): Promise<ApiResponse<BrandingSettings>> => {
    const response = await apiClient.post<ApiResponse<BrandingSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/branding/update`,
      payload,
    );
    return response.data;
  },

  // SEO Platform Settings
  getSeoSettings: async (): Promise<ApiResponse<SeoPlatformSettings>> => {
    const response = await apiClient.post<ApiResponse<SeoPlatformSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/seo`,
    );
    return response.data;
  },

  updateSeoSettings: async (payload: SeoPlatformSettings): Promise<ApiResponse<SeoPlatformSettings>> => {
    const response = await apiClient.post<ApiResponse<SeoPlatformSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/seo/update`,
      payload,
    );
    return response.data;
  },

  // System Settings
  getSystemSettings: async (): Promise<ApiResponse<SystemSettings>> => {
    const response = await apiClient.post<ApiResponse<SystemSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/system`,
    );
    return response.data;
  },

  updateSystemSettings: async (payload: SystemSettings): Promise<ApiResponse<SystemSettings>> => {
    const response = await apiClient.post<ApiResponse<SystemSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/system/update`,
      payload,
    );
    return response.data;
  },

  // Feature Flags
  getFeatureFlags: async (): Promise<ApiResponse<{ key: string; flags: Record<string, boolean> }>> => {
    const response = await apiClient.post<ApiResponse<{ key: string; flags: Record<string, boolean> }>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/features`,
    );
    return response.data;
  },

  updateFeatureFlags: async (payload: Record<string, boolean>): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/features/update`,
      payload,
    );
    return response.data;
  },

  // Maintenance Settings
  getMaintenanceSettings: async (): Promise<ApiResponse<MaintenanceSettings>> => {
    const response = await apiClient.post<ApiResponse<MaintenanceSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/maintenance`,
    );
    return response.data;
  },

  updateMaintenanceSettings: async (payload: MaintenanceSettings): Promise<ApiResponse<MaintenanceSettings>> => {
    const response = await apiClient.post<ApiResponse<MaintenanceSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/maintenance/update`,
      payload,
    );
    return response.data;
  },

  // Integrations & Cloudflare / Firebase
  getIntegrationsStatus: async (): Promise<ApiResponse<IntegrationsStatus>> => {
    const response = await apiClient.post<ApiResponse<IntegrationsStatus>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/integrations/status`,
    );
    return response.data;
  },

  getIntegrationSettings: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/integrations`,
    );
    return response.data;
  },

  updateIntegrationSettings: async (payload: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/integrations/update`,
      payload,
    );
    return response.data;
  },

  testCloudflareConnection: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/integrations/cloudflare/test`,
    );
    return response.data;
  },

  testFirebaseConnection: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/integrations/firebase/test`,
    );
    return response.data;
  },

  // Homepage Layout Settings
  getHomepageSettings: async (): Promise<ApiResponse<HomepageSettings>> => {
    const response = await apiClient.post<ApiResponse<HomepageSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/homepage`,
    );
    return response.data;
  },

  updateHomepageSettings: async (payload: HomepageSettings): Promise<ApiResponse<HomepageSettings>> => {
    const response = await apiClient.post<ApiResponse<HomepageSettings>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/homepage/update`,
      payload,
    );
    return response.data;
  },

  // Master Notification Channels Settings (Push, Email, WhatsApp, SMS/Message)
  getNotificationSettings: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/notifications`,
    );
    return response.data;
  },

  updateNotificationSettings: async (payload: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      `${API_ENDPOINTS.PLATFORM_SETTINGS}/notifications/update`,
      payload,
    );
    return response.data;
  },
};
