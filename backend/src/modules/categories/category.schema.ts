import { z } from 'zod';

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Category name is required').trim(),
    nameHindi: z.string().optional(),
    description: z.string().optional(),
    parent: z.string().optional().nullable(),
    icon: z.string().optional(),
    order: z.number().default(0),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
  }),
});

export const updateCategorySchema = z.object({
  body: z.object({
    id: z.string().min(1, 'Category ID required'),
    name: z.string().optional(),
    nameHindi: z.string().optional(),
    description: z.string().optional(),
    parent: z.string().optional().nullable(),
    icon: z.string().optional(),
    order: z.number().optional(),
    isActive: z.boolean().optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
  }),
});

export const updateCategoryStatusSchema = z.object({
  body: z.object({
    id: z.string().min(1, 'Category ID required'),
    isActive: z.boolean(),
  }),
});
