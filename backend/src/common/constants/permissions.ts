export enum SystemPermissions {
  // Users Permissions
  USERS_VIEW = 'users.view',
  USERS_CREATE = 'users.create',
  USERS_UPDATE = 'users.update',
  USERS_DELETE = 'users.delete',
  USERS_MANAGE = 'users.manage',

  // Roles Permissions
  ROLES_VIEW = 'roles.view',
  ROLES_CREATE = 'roles.create',
  ROLES_UPDATE = 'roles.update',
  ROLES_DELETE = 'roles.delete',
  ROLES_MANAGE = 'roles.manage',

  // Permissions Permissions
  PERMISSIONS_VIEW = 'permissions.view',
  PERMISSIONS_MANAGE = 'permissions.manage',

  // News & Editorial Permissions
  NEWS_VIEW = 'news.view',
  NEWS_CREATE = 'news.create',
  NEWS_UPDATE = 'news.update',
  NEWS_DELETE = 'news.delete',
  NEWS_SUBMIT = 'news.submit',
  NEWS_APPROVE = 'news.approve',
  NEWS_REJECT = 'news.reject',
  NEWS_PUBLISH = 'news.publish',
  NEWS_ARCHIVE = 'news.archive',

  // Categories & Tags Permissions
  CATEGORIES_VIEW = 'categories.view',
  CATEGORIES_MANAGE = 'categories.manage',
  TAGS_VIEW = 'tags.view',
  TAGS_MANAGE = 'tags.manage',

  // Media & Video Permissions
  MEDIA_VIEW = 'media.view',
  MEDIA_UPLOAD = 'media.upload',
  MEDIA_UPDATE = 'media.update',
  MEDIA_DELETE = 'media.delete',
  MEDIA_MANAGE = 'media.manage',
  VIDEOS_VIEW = 'videos.view',
  VIDEOS_CREATE = 'videos.create',
  VIDEOS_UPDATE = 'videos.update',
  VIDEOS_DELETE = 'videos.delete',
  VIDEOS_PUBLISH = 'videos.publish',
  PHOTOS_VIEW = 'photos.view',
  PHOTOS_CREATE = 'photos.create',
  PHOTOS_UPDATE = 'photos.update',
  PHOTOS_DELETE = 'photos.delete',
  GALLERIES_VIEW = 'galleries.view',
  GALLERIES_CREATE = 'galleries.create',
  GALLERIES_UPDATE = 'galleries.update',
  GALLERIES_DELETE = 'galleries.delete',

  // Special Content Permissions
  LIVEBLOG_VIEW = 'liveblog.view',
  LIVEBLOG_CREATE = 'liveblog.create',
  LIVEBLOG_UPDATE = 'liveblog.update',
  LIVEBLOG_PUBLISH = 'liveblog.publish',
  EPAPER_VIEW = 'epaper.view',
  EPAPER_CREATE = 'epaper.create',
  EPAPER_UPDATE = 'epaper.update',
  EPAPER_DELETE = 'epaper.delete',
  EPAPER_PUBLISH = 'epaper.publish',

  // Other Content Permissions
  JOBS_VIEW = 'jobs.view',
  JOBS_MANAGE = 'jobs.manage',
  SCHEMES_VIEW = 'schemes.view',
  SCHEMES_MANAGE = 'schemes.manage',
  WEATHER_VIEW = 'weather.view',
  WEATHER_MANAGE = 'weather.manage',
  HOROSCOPE_VIEW = 'horoscope.view',
  HOROSCOPE_MANAGE = 'horoscope.manage',

  // Search & Trending
  SEARCH_VIEW = 'search.view',
  TRENDING_MANAGE = 'trending.manage',

  // Notifications
  NOTIFICATIONS_VIEW = 'notifications.view',
  NOTIFICATIONS_SEND = 'notifications.send',
  NOTIFICATIONS_MANAGE = 'notifications.manage',

  // User Features
  BOOKMARKS_VIEW = 'bookmarks.view',
  COMMENTS_MANAGE = 'comments.manage',

  // SEO & Ads
  SEO_VIEW = 'seo.view',
  SEO_MANAGE = 'seo.manage',
  ADS_VIEW = 'ads.view',
  ADS_MANAGE = 'ads.manage',

  // Settings & System
  SETTINGS_VIEW = 'settings.view',
  SETTINGS_MANAGE = 'settings.manage',

  // SUPER ADMIN Exclusive Platform Control
  PLATFORM_SETTINGS_VIEW = 'platform.settings.view',
  PLATFORM_SETTINGS_MANAGE = 'platform.settings.manage',
  INTEGRATIONS_VIEW = 'integrations.view',
  INTEGRATIONS_MANAGE = 'integrations.manage',
  AUDITLOGS_VIEW = 'auditlogs.view',
}

export const ALL_PERMISSIONS = Object.values(SystemPermissions);

export const ROLE_PERMISSION_MAP: Record<string, string[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  ADMIN: ALL_PERMISSIONS.filter(
    (p) =>
      p !== SystemPermissions.PLATFORM_SETTINGS_MANAGE &&
      p !== SystemPermissions.INTEGRATIONS_MANAGE,
  ),
  EDITOR: [
    SystemPermissions.NEWS_VIEW,
    SystemPermissions.NEWS_CREATE,
    SystemPermissions.NEWS_UPDATE,
    SystemPermissions.NEWS_DELETE,
    SystemPermissions.NEWS_SUBMIT,
    SystemPermissions.NEWS_APPROVE,
    SystemPermissions.NEWS_REJECT,
    SystemPermissions.NEWS_PUBLISH,
    SystemPermissions.CATEGORIES_VIEW,
    SystemPermissions.CATEGORIES_MANAGE,
    SystemPermissions.TAGS_VIEW,
    SystemPermissions.TAGS_MANAGE,
    SystemPermissions.MEDIA_VIEW,
    SystemPermissions.MEDIA_UPLOAD,
    SystemPermissions.MEDIA_UPDATE,
    SystemPermissions.VIDEOS_VIEW,
    SystemPermissions.VIDEOS_CREATE,
    SystemPermissions.VIDEOS_UPDATE,
    SystemPermissions.VIDEOS_PUBLISH,
    SystemPermissions.PHOTOS_VIEW,
    SystemPermissions.PHOTOS_CREATE,
    SystemPermissions.GALLERIES_VIEW,
    SystemPermissions.GALLERIES_CREATE,
    SystemPermissions.LIVEBLOG_VIEW,
    SystemPermissions.LIVEBLOG_CREATE,
    SystemPermissions.LIVEBLOG_UPDATE,
    SystemPermissions.LIVEBLOG_PUBLISH,
    SystemPermissions.EPAPER_VIEW,
    SystemPermissions.EPAPER_CREATE,
    SystemPermissions.COMMENTS_MANAGE,
  ],
  REPORTER: [
    SystemPermissions.NEWS_VIEW,
    SystemPermissions.NEWS_CREATE,
    SystemPermissions.NEWS_UPDATE,
    SystemPermissions.NEWS_DELETE,
    SystemPermissions.NEWS_SUBMIT,
    SystemPermissions.MEDIA_VIEW,
    SystemPermissions.MEDIA_UPLOAD,
    SystemPermissions.VIDEOS_VIEW,
    SystemPermissions.VIDEOS_CREATE,
    SystemPermissions.PHOTOS_VIEW,
    SystemPermissions.PHOTOS_CREATE,
    SystemPermissions.GALLERIES_VIEW,
    SystemPermissions.GALLERIES_CREATE,
    SystemPermissions.LIVEBLOG_VIEW,
    SystemPermissions.LIVEBLOG_CREATE,
  ],
  CONTENT_MANAGER: [
    SystemPermissions.NEWS_VIEW,
    SystemPermissions.NEWS_CREATE,
    SystemPermissions.NEWS_UPDATE,
    SystemPermissions.CATEGORIES_VIEW,
    SystemPermissions.CATEGORIES_MANAGE,
    SystemPermissions.TAGS_VIEW,
    SystemPermissions.TAGS_MANAGE,
    SystemPermissions.MEDIA_VIEW,
    SystemPermissions.MEDIA_UPLOAD,
    SystemPermissions.JOBS_VIEW,
    SystemPermissions.JOBS_MANAGE,
    SystemPermissions.SCHEMES_VIEW,
    SystemPermissions.SCHEMES_MANAGE,
  ],
  AD_MANAGER: [
    SystemPermissions.ADS_VIEW,
    SystemPermissions.ADS_MANAGE,
    SystemPermissions.NEWS_VIEW,
  ],
  USER: [
    SystemPermissions.NEWS_VIEW,
    SystemPermissions.SEARCH_VIEW,
    SystemPermissions.BOOKMARKS_VIEW,
  ],
};
