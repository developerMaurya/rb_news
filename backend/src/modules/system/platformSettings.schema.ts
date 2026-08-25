import { z } from 'zod';

export const updatePlatformSettingsSchema = z.object({
  body: z.object({
    category: z.enum([
      'general',
      'branding',
      'domain',
      'seo',
      'homepage',
      'media',
      'notifications',
      'ads',
      'analytics',
      'system',
      'features',
      'integrations',
    ]),
    key: z.string().min(1, 'Settings key is required'),
    publicConfig: z.record(z.unknown()).default({}),
    credentials: z.record(z.string()).optional(), // Plaintext input credentials to be encrypted
  }),
});
