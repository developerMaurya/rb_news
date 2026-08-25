import { z } from 'zod';

export const createJobSchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(1),
    organization: z.string({ required_error: 'Organization is required' }).min(1),
    shortDescription: z.string().optional(),
    description: z.string({ required_error: 'Description is required' }).min(1),
    notificationNumber: z.string().optional(),
    postName: z.string().optional(),
    numberOfVacancies: z.number().optional().default(0),
    eligibility: z.string().optional(),
    ageLimit: z.string().optional(),
    applicationFee: z.string().optional(),
    importantDates: z
      .object({
        startDate: z.string().optional(),
        lastDate: z.string().optional(),
        examDate: z.string().optional(),
      })
      .optional(),
    salary: z.string().optional(),
    selectionProcess: z.string().optional(),
    educationalQualification: z.string().optional(),
    experience: z.string().optional(),
    applicationMode: z.enum(['ONLINE', 'OFFLINE']).optional().default('ONLINE'),
    officialWebsite: z.string().url('Invalid officialWebsite URL').optional().or(z.literal('')),
    officialNotificationMedia: z.string().optional(),
    applicationUrl: z.string().url('Invalid applicationUrl').optional().or(z.literal('')),
    category: z.string().optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'EXPIRED', 'ARCHIVED']).optional().default('DRAFT'),
    expiresAt: z.string().optional(),
    isFeatured: z.boolean().optional().default(false),
  }),
});

export const updateJobSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    organization: z.string().optional(),
    shortDescription: z.string().optional(),
    description: z.string().optional(),
    notificationNumber: z.string().optional(),
    postName: z.string().optional(),
    numberOfVacancies: z.number().optional(),
    eligibility: z.string().optional(),
    ageLimit: z.string().optional(),
    applicationFee: z.string().optional(),
    importantDates: z
      .object({
        startDate: z.string().optional(),
        lastDate: z.string().optional(),
        examDate: z.string().optional(),
      })
      .optional(),
    salary: z.string().optional(),
    selectionProcess: z.string().optional(),
    educationalQualification: z.string().optional(),
    experience: z.string().optional(),
    applicationMode: z.enum(['ONLINE', 'OFFLINE']).optional(),
    officialWebsite: z.string().url('Invalid officialWebsite URL').optional().or(z.literal('')),
    officialNotificationMedia: z.string().optional(),
    applicationUrl: z.string().url('Invalid applicationUrl').optional().or(z.literal('')),
    category: z.string().optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'EXPIRED', 'ARCHIVED']).optional(),
    expiresAt: z.string().optional(),
    isFeatured: z.boolean().optional(),
  }),
});
