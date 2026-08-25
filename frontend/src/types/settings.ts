export interface GeneralSettings {
  platformName?: string;
  platformShortName?: string;
  defaultLanguage?: string;
  timezone?: string;
  dateFormat?: string;
  defaultCountry?: string;
  defaultState?: string;
  contactEmail?: string;
  contactPhone?: string;
  supportUrl?: string;
  platformDescription?: string;
}

export interface BrandingSettings {
  platformName?: string;
  brandDescription?: string;
  logoMediaId?: string | null;
  faviconMediaId?: string | null;
  defaultOgImageMediaId?: string | null;
}

export interface SeoPlatformSettings {
  defaultTitle?: string;
  defaultDescription?: string;
  defaultKeywords?: string[];
  defaultRobotsDirective?: string;
  googleVerification?: string;
  bingVerification?: string;
  socialProfileUrls?: {
    facebook?: string;
    twitter?: string;
    youtube?: string;
    instagram?: string;
  };
  organizationName?: string;
  organizationLogo?: string;
}

export interface SystemSettings {
  defaultPaginationLimit?: number;
  maxPaginationLimit?: number;
  rateLimitMaxRequests?: number;
  cacheTtlSeconds?: number;
  analyticsRetentionDays?: number;
}

export interface MaintenanceSettings {
  enabled?: boolean;
  message?: string;
  startAt?: string | null;
  endAt?: string | null;
  allowAdminAccess?: boolean;
}

export interface IntegrationsStatus {
  cloudflareImages?: { configured: boolean; connected: boolean };
  cloudflareStream?: { configured: boolean; connected: boolean };
  firebase?: { configured: boolean; connected: boolean };
  weather?: { configured: boolean; connected: boolean };
}

export interface HomepageSectionConfig {
  key: string;
  title: string;
  enabled: boolean;
  displayOrder: number;
  limit: number;
}

export interface HomepageSettings {
  sections: HomepageSectionConfig[];
  breakingLimit?: number;
  heroLimit?: number;
  latestLimit?: number;
}
