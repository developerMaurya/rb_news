const getApiBaseUrl = (): string => {
  const apiPort = import.meta.env.VITE_API_PORT;
  const envUrl = import.meta.env.VITE_API_BASE_URL || `http://localhost:${apiPort}/api/v1`;

  if (typeof window !== 'undefined' && window.location) {
    const currentHost = window.location.hostname;
    // When accessing via network IP or non-localhost address, point API requests to that same hostname
    if (currentHost && currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
      try {
        const parsed = new URL(envUrl);
        if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
          parsed.hostname = currentHost;
          return parsed.toString().replace(/\/$/, '');
        }
      } catch (e) {
        return envUrl.replace(/localhost|127\.0\.0\.1/, currentHost);
      }
    }
  }
  return envUrl;
};

export const API_BASE_URL = getApiBaseUrl();

export const API_ENDPOINTS = {
  PUBLIC: {
    HOME: '/public/home',
    CATEGORIES: '/public/categories',
    STATES: '/public/states',
  },
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    LOGOUT_ALL: '/auth/logout-all',
    ME: '/auth/me',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  USERS: '/users',
  CONFIG: {
    PUBLIC: '/config/public',
  },
  HOME: '/home',
  NEWS: {
    BASE: '/news',
    BY_SLUG: '/news/by-slug',
    BY_ID: '/news/by-id',
    CREATE: '/news/create',
    UPDATE: '/news/update',
    SUBMIT: '/news/submit',
    APPROVE: '/news/approve',
    REJECT: '/news/reject',
    PUBLISH: '/news/publish',
    UNPUBLISH: '/news/unpublish',
    ARCHIVE: '/news/archive',
    DELETE: '/news/delete',
    VIEWS: '/news/views',
  },
  CATEGORIES: {
    BASE: '/categories',
    BY_SLUG: '/categories/by-slug',
    BY_ID: '/categories/by-id',
    CREATE: '/categories/create',
    UPDATE: '/categories/update',
    STATUS: '/categories/status',
    DELETE: '/categories/delete',
  },
  TAGS: {
    BASE: '/tags',
  },
  LOCATIONS: {
    STATES: '/states',
    DISTRICTS: '/districts',
    TEHSILS: '/tehsils',
  },
  MEDIA: {
    UPLOAD_URL: '/media/upload-url',
    UPLOAD_URL_VIDEO: '/media/upload-url/video',
    BASE: '/media',
    BY_ID: '/media/by-id',
    DELETE: '/media/delete',
  },
  GALLERIES: '/galleries',
  VIDEOS: '/videos',
  BREAKING_NEWS: '/breaking-news',
  LIVE_BLOGS: '/live-blogs',
  EPAPER: '/epaper',
  JOBS: '/jobs',
  SCHEMES: '/schemes',
  WEATHER: '/weather',
  HOROSCOPE: '/horoscope',
  SEARCH: '/search',
  TRENDING: '/trending',
  FEED: '/feed',
  DASHBOARD: '/dashboard',
  SEO: '/seo',
  NOTIFICATIONS: '/notifications',
  ADS: '/ads',
  AD_PLACEMENTS: '/ad-placements',
  ANALYTICS: '/analytics',
  MOBILE: {
    HOME: '/mobile/home',
    CATEGORIES: '/mobile/categories',
    STATES: '/mobile/states',
    DISTRICTS: '/mobile/state/districts',
    SUBCATEGORIES: '/mobile/category/subcategories',
    FILTER: '/mobile/news/filter',
    SEARCH: '/mobile/search',
    DETAIL: '/mobile/news/detail',
    RELATED: '/mobile/news/related',
  },
  REPORTER: {
    DASHBOARD: '/reporter/dashboard',
    NEWS: '/reporter/news',
    CREATE: '/reporter/news',
    SUBMIT: '/reporter/news',
    TEST: '/reporter/news',
  },
  SUBADMIN: {
    DASHBOARD: '/subadmin/dashboard',
    NEWS: '/subadmin/news',
    REVIEW: '/subadmin/news',
    APPROVE: '/subadmin/news',
    REJECT: '/subadmin/news',
    REQUEST_CHANGES: '/subadmin/news',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    NEWS: '/admin/news',
    USERS: '/admin/users',
    REPORTERS: '/admin/reporters',
    SUBADMINS: '/admin/subadmins',
    CATEGORIES: '/admin/categories',
    TAGS: '/admin/tags',
  },
  PAYMENTS: {
    PLANS: '/payments/plans',
    CREATE_ORDER: '/payments/create-order',
    VERIFY: '/payments/verify',
    MY_SUBSCRIPTIONS: '/payments/my-subscriptions',
    AD_BOOKING: '/payments/ad-booking',
  },
  PROFILE: '/profile',
  BOOKMARKS: '/bookmarks',
  COMMENTS: '/comments',
  PLATFORM_SETTINGS: '/platform-settings',
};
