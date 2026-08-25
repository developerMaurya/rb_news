import { z } from 'zod';

export const createLiveBlogSchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(1),
    description: z.string().optional(),
    featuredImage: z.string().optional(),
    category: z.string().optional(),
    tags: z.array(z.string()).optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    tehsil: z.string().optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    seoKeywords: z.string().optional(),
  }),
});

export const updateLiveBlogSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    featuredImage: z.string().optional(),
    category: z.string().optional(),
    tags: z.array(z.string()).optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    tehsil: z.string().optional(),
    status: z.enum(['DRAFT', 'READY', 'LIVE', 'ENDED', 'ARCHIVED']).optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    seoKeywords: z.string().optional(),
  }),
});

export const createLiveBlogPostSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    content: z.string({ required_error: 'Content is required' }).min(1),
    media: z.array(z.string()).optional(),
    video: z.string().optional(),
    isPinned: z.boolean().optional(),
  }),
});

export const updateLiveBlogPostSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    content: z.string().optional(),
    media: z.array(z.string()).optional(),
    video: z.string().optional(),
    isPinned: z.boolean().optional(),
  }),
});
