import { z } from 'zod';

export const createNewsSchema = z.object({
  body: z.object({
    title: z.string().min(2, 'Title must be at least 2 characters long').trim(),
    titleHindi: z.string().optional(),
    shortDescription: z.string().optional(),
    content: z.string().min(2, 'Content must be at least 2 characters long'),
    excerpt: z.string().optional(),
    featuredImage: z.string().optional(),
    category: z.string().min(1, 'Category ID is required'),
    subCategory: z.string().optional().nullable(),
    tags: z.array(z.string()).optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    tehsil: z.string().optional(),
    status: z.string().optional(),
    isBreaking: z.boolean().optional().default(false),
    isFeatured: z.boolean().optional().default(false),
    isTrending: z.boolean().optional().default(false),
    allowComments: z.boolean().optional().default(true),
    scheduledAt: z.string().datetime().optional().nullable(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    seoKeywords: z.array(z.string()).optional(),
    canonicalUrl: z.string().optional(),
    ogTitle: z.string().optional(),
    ogDescription: z.string().optional(),
    ogImage: z.string().optional(),
  }),
});

export const updateNewsSchema = z.object({
  body: z.object({
    id: z.string().min(1, 'News ID required'),
    title: z.string().min(2, 'Title must be at least 2 characters long').optional(),
    titleHindi: z.string().optional(),
    shortDescription: z.string().optional(),
    content: z.string().min(2, 'Content must be at least 2 characters long').optional(),
    excerpt: z.string().optional(),
    featuredImage: z.string().optional(),
    category: z.string().optional(),
    subCategory: z.string().optional().nullable(),
    tags: z.array(z.string()).optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    tehsil: z.string().optional(),
    status: z.string().optional(),
    isBreaking: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    isTrending: z.boolean().optional(),
    allowComments: z.boolean().optional(),
    scheduledAt: z.string().datetime().optional().nullable(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    seoKeywords: z.array(z.string()).optional(),
    canonicalUrl: z.string().optional(),
    ogTitle: z.string().optional(),
    ogDescription: z.string().optional(),
    ogImage: z.string().optional(),
    changeSummary: z.string().optional(),
  }),
});

export const rejectNewsSchema = z.object({
  body: z.object({
    id: z.string().min(1, 'News ID required'),
    reason: z.string().min(5, 'Rejection reason is required (minimum 5 characters)').trim(),
  }),
});

export const reviewNewsSchema = z.object({
  body: z.object({
    id: z.string().min(1, 'News ID required'),
    editorNotes: z.string().optional(),
  }),
});
