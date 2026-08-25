import { z } from 'zod';

export const createStateSchema = z.object({
  body: z.object({
    name: z.string({ required_error: 'State name is required' }).min(1),
    nameHindi: z.string().optional(),
    code: z.string({ required_error: 'State code is required' }).min(2).max(10),
  }),
});

export const updateStateSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    nameHindi: z.string().optional(),
    code: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const createDistrictSchema = z.object({
  body: z.object({
    state: z.string({ required_error: 'state ID is required' }).min(1),
    name: z.string({ required_error: 'District name is required' }).min(1),
    nameHindi: z.string().optional(),
    code: z.string().optional(),
  }),
});

export const updateDistrictSchema = z.object({
  body: z.object({
    state: z.string().optional(),
    name: z.string().optional(),
    nameHindi: z.string().optional(),
    code: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const createTehsilSchema = z.object({
  body: z.object({
    district: z.string({ required_error: 'district ID is required' }).min(1),
    name: z.string({ required_error: 'Tehsil name is required' }).min(1),
    nameHindi: z.string().optional(),
    code: z.string().optional(),
  }),
});

export const updateTehsilSchema = z.object({
  body: z.object({
    district: z.string().optional(),
    name: z.string().optional(),
    nameHindi: z.string().optional(),
    code: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updateStatusSchema = z.object({
  body: z.object({
    isActive: z.boolean({ required_error: 'isActive status boolean is required' }),
  }),
});
