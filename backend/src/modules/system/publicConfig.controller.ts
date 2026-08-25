import { Request, Response } from 'express';
import { sendSuccess } from '../../common/utils/response';
import { PlatformSettings } from './platformSettings.model';

export const getPublicConfig = async (_req: Request, res: Response): Promise<void> => {
  const [general, branding, domain, seo, features, maintenance] = await Promise.all([
    PlatformSettings.findOne({ category: 'general' }),
    PlatformSettings.findOne({ category: 'branding' }),
    PlatformSettings.findOne({ category: 'domain' }),
    PlatformSettings.findOne({ category: 'seo' }),
    PlatformSettings.findOne({ category: 'features' }),
    PlatformSettings.findOne({ category: 'system' }),
  ]);

  const PORT = process.env.PORT;

  sendSuccess(res, 'Public configuration retrieved successfully', {
    general: {
      siteName: general?.publicConfig?.siteName || 'Jan Samvad Hindi News',
      defaultLanguage: general?.publicConfig?.defaultLanguage || 'hi',
    },
    branding: {
      logoMediaId: branding?.publicConfig?.logoMediaId || null,
      faviconMediaId: branding?.publicConfig?.faviconMediaId || null,
      defaultOgImageMediaId: branding?.publicConfig?.defaultOgImageMediaId || null,
    },
    domain: {
      websiteBaseUrl: domain?.publicConfig?.websiteBaseUrl || process.env.WEBSITE_BASE_URL || 'https://jansamvad.com',
      apiBaseUrl: domain?.publicConfig?.apiBaseUrl || `http://localhost:${PORT}`,
      cdnBaseUrl: domain?.publicConfig?.cdnBaseUrl || process.env.CDN_BASE_URL || 'https://cdn.jansamvad.com',
    },
    seoDefaults: {
      defaultTitle: seo?.publicConfig?.defaultTitle || 'Jan Samvad - Hindi News Platform',
      defaultDescription: seo?.publicConfig?.defaultDescription || 'Latest Hindi News & Regional Updates',
      socialProfileUrls: seo?.publicConfig?.socialProfileUrls || {},
    },
    features: {
      breakingNewsTicker: features?.publicConfig?.breakingNewsTicker ?? true,
      liveBlogsEnabled: features?.publicConfig?.liveBlogsEnabled ?? true,
      epaperModuleEnabled: features?.publicConfig?.epaperModuleEnabled ?? true,
      weatherWidgetEnabled: features?.publicConfig?.weatherWidgetEnabled ?? true,
      horoscopeWidgetEnabled: features?.publicConfig?.horoscopeWidgetEnabled ?? true,
    },
    maintenance: {
      isMaintenanceMode: maintenance?.publicConfig?.isMaintenanceMode ?? false,
      maintenanceMessage: maintenance?.publicConfig?.maintenanceMessage || 'System maintenance in progress.',
    },
  });
};
