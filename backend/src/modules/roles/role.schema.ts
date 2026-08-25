import { z } from 'zod';

export const createRoleSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Role name is required').trim().toUpperCase(),
    description: z.string().optional(),
    permissionCodes: z.array(z.string()).default([]),
  }),
});

export const updateRoleSchema = z.object({
  body: z.object({
    id: z.string().min(1, 'Role ID parameter is required'),
    description: z.string().optional(),
    permissionCodes: z.array(z.string()).optional(),
  }),
});
