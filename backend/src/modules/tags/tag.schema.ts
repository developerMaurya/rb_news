import { z } from 'zod';

export const createTagSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Tag name is required').trim(),
    nameHindi: z.string().optional(),
    description: z.string().optional(),
  }),
});

export const updateTagSchema = z.object({
  body: z.object({
    id: z.string().min(1, 'Tag ID required'),
    name: z.string().optional(),
    nameHindi: z.string().optional(),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updateTagStatusSchema = z.object({
  body: z.object({
    id: z.string().min(1, 'Tag ID required'),
    isActive: z.boolean(),
  }),
});
