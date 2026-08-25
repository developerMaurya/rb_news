import { z } from 'zod';

export const requestImageUploadUrlSchema = z.object({
  body: z.object({
    fileName: z.string({ required_error: 'fileName is required' }).min(1),
    contentType: z.string().optional().default('image/jpeg'),
    fileSize: z.number().optional(),
    altText: z.string().optional(),
    caption: z.string().optional(),
    credit: z.string().optional(),
  }),
});

export const requestVideoUploadUrlSchema = z.object({
  body: z.object({
    fileName: z.string({ required_error: 'fileName is required' }).min(1),
    contentType: z.string().optional().default('video/mp4'),
    fileSize: z.number().optional(),
    maxDurationSeconds: z.number().optional().default(3600),
    title: z.string().optional(),
    description: z.string().optional(),
    caption: z.string().optional(),
    credit: z.string().optional(),
  }),
});

export const updateImageMetadataSchema = z.object({
  body: z.object({
    altText: z.string().optional(),
    caption: z.string().optional(),
    credit: z.string().optional(),
  }),
});

export const updateVideoMetadataSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    caption: z.string().optional(),
    credit: z.string().optional(),
    thumbnailUrl: z.string().optional(),
  }),
});
