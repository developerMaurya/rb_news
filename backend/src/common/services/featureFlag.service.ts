import { PlatformSettings } from '../../modules/system/platformSettings.model';

export type FeatureKey =
  | 'breakingNews'
  | 'liveBlog'
  | 'epaper'
  | 'jobs'
  | 'schemes'
  | 'weather'
  | 'horoscope'
  | 'videos'
  | 'photoGalleries'
  | 'comments'
  | 'notifications'
  | 'ads'
  | 'search'
  | 'trending';

export class FeatureFlagService {
  /**
   * Checks if a specific feature flag is currently enabled.
   */
  public static async isEnabled(feature: FeatureKey): Promise<boolean> {
    try {
      const setting = await PlatformSettings.findOne({ key: 'features' });
      if (!setting || !setting.publicConfig) {
        return true; // Default to enabled if not configured
      }

      const flags = setting.publicConfig as Record<string, boolean>;
      return flags[feature] !== false;
    } catch {
      return true;
    }
  }

  /**
   * Returns dictionary of all feature flag statuses.
   */
  public static async getAllFlags(): Promise<Record<FeatureKey, boolean>> {
    const defaultFlags: Record<FeatureKey, boolean> = {
      breakingNews: true,
      liveBlog: true,
      epaper: true,
      jobs: true,
      schemes: true,
      weather: true,
      horoscope: true,
      videos: true,
      photoGalleries: true,
      comments: true,
      notifications: true,
      ads: true,
      search: true,
      trending: true,
    };

    try {
      const setting = await PlatformSettings.findOne({ key: 'features' });
      if (!setting || !setting.publicConfig) {
        return defaultFlags;
      }

      const configuredFlags = setting.publicConfig as Record<string, boolean>;
      return { ...defaultFlags, ...configuredFlags };
    } catch {
      return defaultFlags;
    }
  }
}
