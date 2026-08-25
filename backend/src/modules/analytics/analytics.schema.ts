import { z } from 'zod';

export const recordAnalyticsEventSchema = z.object({
  body: z.object({
    eventType: z.enum(['VIEW', 'SHARE', 'CLICK', 'BOOKMARK', 'VIDEO_PLAY', 'GALLERY_VIEW']),
    resourceType: z.enum(['News', 'Video', 'Gallery', 'Job', 'Scheme', 'LiveBlog']),
    resourceId: z.string().min(1, 'Resource ID is required'),
    category: z.string().optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    author: z.string().optional(),
    deviceType: z.enum(['WEB', 'ANDROID', 'IOS']).default('WEB'),
  }),
});
