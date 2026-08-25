export interface NotificationItem {
  id: string;
  _id?: string;
  title: string;
  body: string;
  imageUrl?: string;
  linkUrl?: string;
  deepLink?: {
    route?: string;
    resourceType?: string;
    resourceId?: string;
    slug?: string;
  };
  data?: Record<string, any>;
  type?: 'NEWS' | 'SYSTEM' | 'ALERT' | 'NEWS_PUBLISHED' | string;
  status?: string;
  isRead?: boolean;
  readAt?: string;
  createdAt?: string;
}

export interface DeviceRegistrationPayload {
  fcmToken?: string;
  token?: string;
  deviceId?: string;
  platform?: 'web' | 'android' | 'ios' | string;
  appVersion?: string;
}

export interface NotificationPreference {
  breakingNews?: boolean;
  categoryAlerts?: boolean;
  locationAlerts?: boolean;
  jobAlerts?: boolean;
  schemeAlerts?: boolean;
}
