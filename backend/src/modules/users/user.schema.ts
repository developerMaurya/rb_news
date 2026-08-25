import { z } from 'zod';
import { UserStatus } from './user.model';

export const createUserSchema = z.object({
  body: z.object({
    firstName: z.string().min(1, 'First name is required').trim(),
    lastName: z.string().optional(),
    email: z.string().email('Invalid email address').trim().toLowerCase(),
    password: z.string().min(8, 'Password must be at least 8 characters long'),
    phone: z.string().optional(),
    username: z.string().optional(),
    roleCodes: z.array(z.string()).min(1, 'At least one role code is required'),
    bio: z.string().optional(),
    avatar: z.string().optional(),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    id: z.string().min(1, 'User ID parameter required'),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    bio: z.string().optional(),
    avatar: z.string().optional(),
  }),
});

export const updateStatusSchema = z.object({
  body: z.object({
    id: z.string().min(1, 'User ID parameter required'),
    status: z.nativeEnum(UserStatus),
  }),
});

export const updateRolesSchema = z.object({
  body: z.object({
    id: z.string().min(1, 'User ID parameter required'),
    roleCodes: z.array(z.string()).min(1, 'At least one role code is required'),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    bio: z.string().optional(),
    avatar: z.string().optional(),
  }),
});
