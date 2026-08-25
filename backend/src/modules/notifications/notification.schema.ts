import { z } from 'zod';

export const registerDeviceSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Device FCM token is required'),
    platform: z.enum(['ANDROID', 'IOS', 'WEB']),
    deviceId: z.string().optional(),
    appVersion: z.string().optional(),
    osVersion: z.string().optional(),
    deviceModel: z.string().optional(),
    locale: z.string().optional(),
    timezone: z.string().optional(),
  }),
});

export const updatePreferencesSchema = z.object({
  body: z.object({
    breakingNews: z.boolean().optional(),
    latestNews: z.boolean().optional(),
    videos: z.boolean().optional(),
    photos: z.boolean().optional(),
    liveBlog: z.boolean().optional(),
    jobs: z.boolean().optional(),
    schemes: z.boolean().optional(),
    weather: z.boolean().optional(),
    horoscope: z.boolean().optional(),
    system: z.boolean().optional(),
    enabled: z.boolean().optional(),
    quietHours: z
      .object({
        enabled: z.boolean().optional(),
        start: z.string().optional(),
        end: z.string().optional(),
      })
      .optional(),
    preferredLanguage: z.string().optional(),
  }),
});

export const updateSubscriptionsSchema = z.object({
  body: z.object({
    categories: z.array(z.string()).optional(),
    states: z.array(z.string()).optional(),
    districts: z.array(z.string()).optional(),
  }),
});

export const sendNotificationSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    body: z.string().min(1, 'Body is required'),
    type: z.enum([
      'BREAKING_NEWS',
      'NEWS_PUBLISHED',
      'LIVE_BLOG',
      'VIDEO',
      'PHOTO',
      'JOB',
      'SCHEME',
      'SYSTEM',
      'CUSTOM',
    ]),
    audience: z.enum([
      'ALL_USERS',
      'REGISTERED_USERS',
      'GUEST_DEVICES',
      'CATEGORY',
      'STATE',
      'DISTRICT',
      'SPECIFIC_USERS',
    ]),
    category: z.string().optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    userIds: z.array(z.string()).optional(),
    deepLink: z
      .object({
        route: z.string().optional(),
        resourceType: z.string().optional(),
        resourceId: z.string().optional(),
        slug: z.string().optional(),
      })
      .optional(),
  }),
});
