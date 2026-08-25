import { z } from 'zod';

export const createBreakingNewsSchema = z.object({
  body: z.object({
    headline: z.string().optional(),
    title: z.string().optional(),
    shortText: z.string().optional(),
    description: z.string().optional(),
    news: z.string().optional(),
    priority: z.number().optional().default(0),
    displayOrder: z.number().optional().default(0),
    startsAt: z.string().optional(),
    expiresAt: z.string().optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'EXPIRED']).optional().default('ACTIVE'),
    isActive: z.boolean().optional(),
    imageUrl: z.string().optional(),
    place: z.string().optional(),
    district: z.string().optional(),
    state: z.string().optional(),
    category: z.string().optional(),
    theme: z.string().optional(),
    linkUrl: z.string().optional(),
  }).refine((data) => !!(data.headline || data.title), {
    message: 'Either headline or title is required',
    path: ['headline'],
  }),
});

export const updateBreakingNewsSchema = z.object({
  body: z.object({
    headline: z.string().optional(),
    shortText: z.string().optional(),
    news: z.string().optional(),
    priority: z.number().optional(),
    displayOrder: z.number().optional(),
    startsAt: z.string().optional(),
    expiresAt: z.string().optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'EXPIRED']).optional(),
    isActive: z.boolean().optional(),
  }),
});
