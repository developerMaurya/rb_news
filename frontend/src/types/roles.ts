export enum SystemRoles {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
  REPORTER = 'REPORTER',
  CONTENT_MANAGER = 'CONTENT_MANAGER',
  AD_MANAGER = 'AD_MANAGER',
  USER = 'USER',
}

export type RoleCode = keyof typeof SystemRoles | string;

export enum SystemPermissions {
  USERS_VIEW = 'users.view',
  USERS_CREATE = 'users.create',
  USERS_UPDATE = 'users.update',
  USERS_DELETE = 'users.delete',
  USERS_MANAGE = 'users.manage',

  ROLES_VIEW = 'roles.view',
  ROLES_CREATE = 'roles.create',
  ROLES_UPDATE = 'roles.update',
  ROLES_DELETE = 'roles.delete',
  ROLES_MANAGE = 'roles.manage',

  PERMISSIONS_VIEW = 'permissions.view',
  PERMISSIONS_MANAGE = 'permissions.manage',

  NEWS_VIEW = 'news.view',
  NEWS_CREATE = 'news.create',
  NEWS_UPDATE = 'news.update',
  NEWS_DELETE = 'news.delete',
  NEWS_SUBMIT = 'news.submit',
  NEWS_APPROVE = 'news.approve',
  NEWS_REJECT = 'news.reject',
  NEWS_PUBLISH = 'news.publish',
  NEWS_ARCHIVE = 'news.archive',

  CATEGORIES_VIEW = 'categories.view',
  CATEGORIES_MANAGE = 'categories.manage',
  TAGS_VIEW = 'tags.view',
  TAGS_MANAGE = 'tags.manage',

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

  LIVEBLOG_VIEW = 'liveblog.view',
  LIVEBLOG_CREATE = 'liveblog.create',
  LIVEBLOG_UPDATE = 'liveblog.update',
  LIVEBLOG_PUBLISH = 'liveblog.publish',

  EPAPER_VIEW = 'epaper.view',
  EPAPER_CREATE = 'epaper.create',
  EPAPER_UPDATE = 'epaper.update',
  EPAPER_DELETE = 'epaper.delete',
  EPAPER_PUBLISH = 'epaper.publish',

  JOBS_VIEW = 'jobs.view',
  JOBS_MANAGE = 'jobs.manage',

  SCHEMES_VIEW = 'schemes.view',
  SCHEMES_MANAGE = 'schemes.manage',

  WEATHER_VIEW = 'weather.view',
  WEATHER_MANAGE = 'weather.manage',

  HOROSCOPE_VIEW = 'horoscope.view',
  HOROSCOPE_MANAGE = 'horoscope.manage',

  SEARCH_VIEW = 'search.view',
  TRENDING_MANAGE = 'trending.manage',

  NOTIFICATIONS_VIEW = 'notifications.view',
  NOTIFICATIONS_SEND = 'notifications.send',
  NOTIFICATIONS_MANAGE = 'notifications.manage',

  BOOKMARKS_VIEW = 'bookmarks.view',
  COMMENTS_MANAGE = 'comments.manage',

  SEO_VIEW = 'seo.view',
  SEO_MANAGE = 'seo.manage',

  ADS_VIEW = 'ads.view',
  ADS_MANAGE = 'ads.manage',

  SETTINGS_VIEW = 'settings.view',
  SETTINGS_MANAGE = 'settings.manage',

  PLATFORM_SETTINGS_VIEW = 'platform.settings.view',
  PLATFORM_SETTINGS_MANAGE = 'platform.settings.manage',
  INTEGRATIONS_VIEW = 'integrations.view',
  INTEGRATIONS_MANAGE = 'integrations.manage',
  AUDITLOGS_VIEW = 'auditlogs.view',
}
