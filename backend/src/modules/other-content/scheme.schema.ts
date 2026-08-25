import { z } from 'zod';

export const createSchemeSchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(1),
    department: z.string().optional(),
    description: z.string({ required_error: 'Description is required' }).min(1),
    benefits: z.string().optional(),
    eligibility: z.string().optional(),
    requiredDocuments: z.string().optional(),
    applicationProcess: z.string().optional(),
    applicationUrl: z.string().url('Invalid applicationUrl').optional().or(z.literal('')),
    officialWebsite: z.string().url('Invalid officialWebsite URL').optional().or(z.literal('')),
    helpline: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    category: z.string().optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'EXPIRED', 'ARCHIVED']).optional().default('DRAFT'),
    isFeatured: z.boolean().optional().default(false),
  }),
});

export const updateSchemeSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    department: z.string().optional(),
    description: z.string().optional(),
    benefits: z.string().optional(),
    eligibility: z.string().optional(),
    requiredDocuments: z.string().optional(),
    applicationProcess: z.string().optional(),
    applicationUrl: z.string().url('Invalid applicationUrl').optional().or(z.literal('')),
    officialWebsite: z.string().url('Invalid officialWebsite URL').optional().or(z.literal('')),
    helpline: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    category: z.string().optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'EXPIRED', 'ARCHIVED']).optional(),
    isFeatured: z.boolean().optional(),
  }),
});
