import { Request, Response, NextFunction } from 'express';
import { PlatformSettings } from './platformSettings.model';
import { encryptCredential } from '../../common/utils/crypto';
import { sendSuccess } from '../../common/utils/response';
import { logAudit } from '../../common/services/audit.service';
import { CloudflareService } from '../../common/services/cloudflare.service';
import { FirebaseService } from '../../common/services/firebase.service';
import { FeatureFlagService } from '../../common/services/featureFlag.service';
import { Media } from '../media/media.model';
import { ApiError } from '../../common/errors/apiError';
import { isValidObjectId } from '../../common/utils/sanitize';

export const getPlatformSettings = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await PlatformSettings.find();
    const maskedSettings = settings.map((s) => s.getMaskedResponse());

    return sendSuccess(res, 'Platform settings retrieved successfully', maskedSettings);
  } catch (error) {
    next(error);
  }
};

export const updatePlatformSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, key, publicConfig, credentials } = req.body;

    let setting = await PlatformSettings.findOne({ key });
    const encryptedCredentials: Record<string, string> = setting?.encryptedCredentials || {};

    if (credentials) {
      for (const [credKey, plainText] of Object.entries(credentials)) {
        const strVal = String(plainText);
        if (strVal && !strVal.startsWith('*')) {
          encryptedCredentials[credKey] = encryptCredential(strVal);
        }
      }
    }

    if (!setting) {
      setting = new PlatformSettings({
        category: category || 'general',
        key,
        publicConfig: publicConfig || {},
        encryptedCredentials,
        isConfigured: true,
        updatedBy: req.user?.id,
      });
    } else {
      if (category) setting.category = category;
      setting.publicConfig = { ...setting.publicConfig, ...publicConfig };
      setting.encryptedCredentials = { ...setting.encryptedCredentials, ...encryptedCredentials };
      setting.markModified('encryptedCredentials');
      setting.markModified('publicConfig');
      setting.isConfigured = true;
      setting.updatedBy = req.user?.id as any;
    }

    await setting.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'PLATFORM_SETTINGS_UPDATE',
      resource: 'PlatformSettings',
      resourceId: key,
      req,
      details: { key, category },
    });

    return sendSuccess(res, `Platform setting '${key}' updated successfully`, setting.getMaskedResponse());
  } catch (error) {
    next(error);
  }
};

// Generic helper for category-based setting fetch
const getCategorySetting = (category: string, defaultKey: string, defaultVal: Record<string, unknown>) => {
  return async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const setting = await PlatformSettings.findOne({ key: defaultKey });
      const response = {
        key: defaultKey,
        category,
        ...(setting?.publicConfig || defaultVal),
      };
      return sendSuccess(res, `${category} settings retrieved successfully`, response);
    } catch (error) {
      next(error);
    }
  };
};

// Generic helper for category-based setting update
const updateCategorySetting = (category: any, defaultKey: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = req.body;
      const config = payload.publicConfig ? payload.publicConfig : payload;

      req.body = {
        category,
        key: defaultKey,
        publicConfig: config,
      };
      return updatePlatformSettings(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};

export const getGeneralSettings = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const setting = await PlatformSettings.findOne({ key: 'general' });
    const defaults = {
      platformName: 'Jan Samvad',
      platformShortName: 'JanSamvad',
      defaultLanguage: 'hi',
      supportedLanguages: ['hi', 'en'],
      timezone: 'Asia/Kolkata',
      dateFormat: 'DD/MM/YYYY',
      defaultCountry: 'India',
      defaultState: 'Uttar Pradesh',
      contactEmail: 'support@jansamvad.com',
      contactPhone: '+91 1800-123-4567',
      supportUrl: 'https://jansamvad.com/support',
      platformDescription: 'Professional Hindi News & Regional Media Platform',
    };

    const config = setting?.publicConfig || {};
    const platformName = (config.platformName || config.siteName || defaults.platformName) as string;

    const response = {
      key: 'general',
      category: 'general',
      ...defaults,
      ...config,
      platformName,
    };

    return sendSuccess(res, 'General settings retrieved successfully', response);
  } catch (error) {
    next(error);
  }
};
export const updateGeneralSettings = updateCategorySetting('general', 'general');

// 2. Branding Settings
export const getBrandingSettings = getCategorySetting('branding', 'branding', {
  platformName: 'Jan Samvad',
  brandDescription: 'Professional Hindi News Platform',
  logoMediaId: null,
  faviconMediaId: null,
  defaultOgImageMediaId: null,
});

export const updateBrandingSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { logoMediaId, faviconMediaId, defaultOgImageMediaId } = req.body;

    // Validate media references if provided
    for (const [key, mediaId] of Object.entries({ logoMediaId, faviconMediaId, defaultOgImageMediaId })) {
      if (mediaId) {
        if (!isValidObjectId(mediaId as string)) {
          throw ApiError.badRequest(`Invalid media ID format for ${key}`);
        }
        const mediaDoc = await Media.findById(mediaId);
        if (!mediaDoc) throw ApiError.badRequest(`Referenced media asset for ${key} does not exist`);
      }
    }

    req.body = {
      category: 'branding',
      key: 'branding',
      publicConfig: req.body,
    };
    return updatePlatformSettings(req, res, next);
  } catch (error) {
    next(error);
  }
};

// 3. Domain Settings
export const getDomainSettings = getCategorySetting('domain', 'domain', {
  websiteBaseUrl: process.env.WEBSITE_BASE_URL || 'https://jansamvad.com',
  apiBaseUrl: `http://localhost:${process.env.PORT}`,
  cdnBaseUrl: process.env.CDN_BASE_URL || 'https://cdn.jansamvad.com',
});
export const updateDomainSettings = updateCategorySetting('domain', 'domain');

// 4. SEO Platform Settings
export const getSeoPlatformSettings = getCategorySetting('seo', 'seo', {
  defaultTitle: 'Jan Samvad - Hindi News Platform',
  defaultDescription: 'Latest Hindi News, Breaking Updates & Local Regional Coverage',
  defaultKeywords: ['Hindi News', 'Jan Samvad', 'Breaking News', 'Latest News'],
  defaultRobotsDirective: 'index, follow',
  googleVerification: '',
  bingVerification: '',
  socialProfileUrls: {
    facebook: 'https://facebook.com/jansamvad',
    twitter: 'https://twitter.com/jansamvad',
    youtube: 'https://youtube.com/jansamvad',
    instagram: 'https://instagram.com/jansamvad',
  },
  organizationName: 'Jan Samvad Media Network',
  organizationLogo: '',
});
export const updateSeoPlatformSettings = updateCategorySetting('seo', 'seo');

// 5. System Settings
export const getSystemSettings = getCategorySetting('system', 'system', {
  defaultPaginationLimit: 20,
  maxPaginationLimit: 100,
  rateLimitMaxRequests: 100,
  cacheTtlSeconds: 300,
  analyticsRetentionDays: 90,
});
export const updateSystemSettings = updateCategorySetting('system', 'system');

// 5b. Master Notification Channels (Push, Email, WhatsApp, SMS/Message)
export const getNotificationSettings = getCategorySetting('notifications', 'notifications', {
  allowPushNotification: true,
  allowEmailNotification: true,
  allowWhatsAppNotification: false,
  allowSmsNotification: false,
  whatsAppStatus: 'COMING_SOON',
  smsStatus: 'COMING_SOON',
  whatsAppApiKey: '',
  emailSenderAddress: 'notifications@jansamvad.com',
  smsGatewayProvider: '',
});
export const updateNotificationSettings = updateCategorySetting('notifications', 'notifications');

// 6. Feature Flags
export const getFeatureFlags = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const flags = await FeatureFlagService.getAllFlags();
    return sendSuccess(res, 'Feature flags retrieved successfully', { key: 'features', flags });
  } catch (error) {
    next(error);
  }
};
export const updateFeatureFlags = updateCategorySetting('features', 'features');

// 7. Maintenance Mode Settings
export const getMaintenanceSettings = getCategorySetting('system', 'maintenance', {
  enabled: false,
  message: 'Platform is currently undergoing scheduled maintenance. Please check back shortly.',
  startAt: null,
  endAt: null,
  allowAdminAccess: true,
});
export const updateMaintenanceSettings = updateCategorySetting('system', 'maintenance');

// 8. Integrations Status API
export const getIntegrationsStatus = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [cfStatus, fbStatus] = await Promise.all([
      CloudflareService.testConnection(),
      FirebaseService.testConnection(),
    ]);

    const weatherSetting = await PlatformSettings.findOne({ key: 'weather' });

    const statusMap = {
      cloudflareImages: {
        configured: cfStatus.images.configured,
        connected: cfStatus.images.connected,
      },
      cloudflareStream: {
        configured: cfStatus.stream.configured,
        connected: cfStatus.stream.connected,
      },
      firebase: {
        configured: fbStatus.configured,
        connected: fbStatus.connected,
      },
      weather: {
        configured: Boolean(weatherSetting?.isConfigured),
        connected: Boolean(weatherSetting?.isConfigured),
      },
    };

    return sendSuccess(res, 'Integration status retrieved successfully', statusMap);
  } catch (error) {
    next(error);
  }
};

export const getIntegrationSettings = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const integrations = await PlatformSettings.find({ category: 'integrations' });
    const integrationMap: Record<string, unknown> = {};

    for (const item of integrations) {
      const masked = item.getMaskedResponse();
      integrationMap[item.key] = {
        configured: item.isConfigured,
        publicConfig: masked.publicConfig,
        credentials: masked.credentials,
      };
    }

    return sendSuccess(res, 'Integration settings retrieved successfully', { integrations: integrationMap });
  } catch (error) {
    next(error);
  }
};

export const updateIntegrationSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    req.body.category = 'integrations';
    return updatePlatformSettings(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const getHomepageSettings = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const setting = await PlatformSettings.findOne({ key: 'homepage' });
    const defaultSections = [
      { key: 'breakingNews', title: 'Breaking News', enabled: true, displayOrder: 1, limit: 5 },
      { key: 'heroNews', title: 'Hero Stories', enabled: true, displayOrder: 2, limit: 5 },
      { key: 'latestNews', title: 'Latest Headlines', enabled: true, displayOrder: 3, limit: 10 },
      { key: 'trendingNews', title: 'Trending News', enabled: true, displayOrder: 4, limit: 6 },
      { key: 'videos', title: 'Video News', enabled: true, displayOrder: 5, limit: 6 },
      { key: 'galleries', title: 'Photo Galleries', enabled: true, displayOrder: 6, limit: 6 },
      { key: 'liveBlogs', title: 'Live Updates', enabled: true, displayOrder: 7, limit: 4 },
      { key: 'jobs', title: 'Government Jobs', enabled: true, displayOrder: 8, limit: 5 },
      { key: 'schemes', title: 'Government Schemes', enabled: true, displayOrder: 9, limit: 5 },
      { key: 'weather', title: 'Weather Report', enabled: true, displayOrder: 10, limit: 1 },
      { key: 'horoscope', title: 'Daily Horoscope', enabled: true, displayOrder: 11, limit: 12 },
    ];

    const config = setting?.publicConfig || {};
    const sections = config.sections || defaultSections;

    const response = {
      key: 'homepage',
      category: 'homepage',
      sections,
      breakingLimit: config.breakingLimit || 5,
      heroLimit: config.heroLimit || 5,
      latestLimit: config.latestLimit || 10,
    };

    return sendSuccess(res, 'Homepage settings retrieved successfully', response);
  } catch (error) {
    next(error);
  }
};

export const updateHomepageSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = req.body;
    const config = payload.publicConfig ? payload.publicConfig : payload;

    req.body = {
      category: 'homepage',
      key: 'homepage',
      publicConfig: config,
    };

    return updatePlatformSettings(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const testCloudflareConnection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await CloudflareService.testConnection();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'CLOUDFLARE_TEST_CONNECTION',
      resource: 'PlatformSettings',
      resourceId: 'cloudflare',
      req,
      details: {
        imagesConnected: result.images.connected,
        streamConnected: result.stream.connected,
      },
    });

    return sendSuccess(res, 'Cloudflare connection test performed successfully', result);
  } catch (error) {
    next(error);
  }
};

export const testFirebaseConnection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await FirebaseService.testConnection();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'FIREBASE_TEST_CONNECTION',
      resource: 'PlatformSettings',
      resourceId: 'firebase',
      req,
      details: {
        configured: result.configured,
        connected: result.connected,
        projectId: result.projectId,
      },
    });

    return sendSuccess(res, 'Firebase connection test performed successfully', result);
  } catch (error) {
    next(error);
  }
};
