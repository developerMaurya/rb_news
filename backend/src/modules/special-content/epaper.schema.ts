import { z } from 'zod';

export const createEpaperSchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(1),
    editionName: z.string({ required_error: 'Edition name is required' }).min(1),
    editionDate: z.string({ required_error: 'Edition date is required' }),
    language: z.string().optional().default('hi'),
    state: z.string().optional(),
    district: z.string().optional(),
    coverImage: z.string().optional(),
    pdfMedia: z.string().optional(),
    pageCount: z.number().optional().default(1),
    status: z.enum(['DRAFT', 'PROCESSING', 'READY', 'PUBLISHED', 'ARCHIVED']).optional().default('DRAFT'),
  }),
});

export const updateEpaperSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    editionName: z.string().optional(),
    editionDate: z.string().optional(),
    language: z.string().optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    coverImage: z.string().optional(),
    pdfMedia: z.string().optional(),
    pageCount: z.number().optional(),
    status: z.enum(['DRAFT', 'PROCESSING', 'READY', 'PUBLISHED', 'ARCHIVED']).optional(),
  }),
});
