import { z } from 'zod';

export const createAdPlacementSchema = z.object({
  body: z.object({
    key: z.string().min(1, 'Placement key is required'),
    name: z.string().min(1, 'Placement name is required'),
    description: z.string().optional(),
    enabled: z.boolean().default(true),
    allowedTypes: z
      .array(z.enum(['BANNER', 'NATIVE', 'VIDEO', 'HTML', 'SCRIPT', 'CUSTOM']))
      .default(['BANNER']),
    maxAds: z.number().int().positive().default(5),
    displayOrder: z.number().int().default(0),
  }),
});

export const updateAdPlacementSchema = z.object({
  body: z.object({
    key: z.string().optional(),
    name: z.string().optional(),
    description: z.string().optional(),
    enabled: z.boolean().optional(),
    allowedTypes: z.array(z.enum(['BANNER', 'NATIVE', 'VIDEO', 'HTML', 'SCRIPT', 'CUSTOM'])).optional(),
    maxAds: z.number().int().positive().optional(),
    displayOrder: z.number().int().optional(),
  }),
});

export const createAdSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Ad name is required'),
    type: z.enum(['BANNER', 'NATIVE', 'VIDEO', 'HTML', 'SCRIPT', 'CUSTOM']),
    placement: z.string().min(1, 'Ad placement ID is required'),
    creativeMedia: z.string().optional(),
    targetUrl: z.string().url('Invalid target URL format').optional(),
    customCode: z.string().optional(),
    status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'EXPIRED']).default('DRAFT'),
    startAt: z.string().min(1, 'Start date is required'),
    endAt: z.string().min(1, 'End date is required'),
    priority: z.number().int().default(0),
    targeting: z
      .object({
        platform: z.enum(['ALL', 'WEB', 'APP']).optional(),
        category: z.string().optional(),
        state: z.string().optional(),
        district: z.string().optional(),
        tehsil: z.string().optional(),
      })
      .optional(),
  }),
});

export const updateAdSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    type: z.enum(['BANNER', 'NATIVE', 'VIDEO', 'HTML', 'SCRIPT', 'CUSTOM']).optional(),
    placement: z.string().optional(),
    creativeMedia: z.string().optional(),
    targetUrl: z.string().url('Invalid target URL format').optional(),
    customCode: z.string().optional(),
    status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'EXPIRED']).optional(),
    startAt: z.string().optional(),
    endAt: z.string().optional(),
    priority: z.number().int().optional(),
    targeting: z
      .object({
        platform: z.enum(['ALL', 'WEB', 'APP']).optional(),
        category: z.string().optional(),
        state: z.string().optional(),
        district: z.string().optional(),
        tehsil: z.string().optional(),
      })
      .optional(),
  }),
});
