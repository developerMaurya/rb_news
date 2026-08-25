import { z } from 'zod';

const zodiacEnum = z.enum([
  'ARIES',
  'TAURUS',
  'GEMINI',
  'CANCER',
  'LEO',
  'VIRGO',
  'LIBRA',
  'SCORPIO',
  'SAGITTARIUS',
  'CAPRICORN',
  'AQUARIUS',
  'PISCES',
]);

export const createHoroscopeSchema = z.object({
  body: z.object({
    zodiacSign: zodiacEnum,
    date: z.string({ required_error: 'Date is required' }),
    title: z.string().optional(),
    prediction: z.string({ required_error: 'Prediction content is required' }).min(1),
    career: z.string().optional(),
    finance: z.string().optional(),
    health: z.string().optional(),
    love: z.string().optional(),
    family: z.string().optional(),
    luckyNumber: z.number().optional(),
    luckyColor: z.string().optional(),
    rating: z.number().min(1).max(5).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED']).optional().default('DRAFT'),
  }),
});

export const updateHoroscopeSchema = z.object({
  body: z.object({
    zodiacSign: zodiacEnum.optional(),
    date: z.string().optional(),
    title: z.string().optional(),
    prediction: z.string().optional(),
    career: z.string().optional(),
    finance: z.string().optional(),
    health: z.string().optional(),
    love: z.string().optional(),
    family: z.string().optional(),
    luckyNumber: z.number().optional(),
    luckyColor: z.string().optional(),
    rating: z.number().min(1).max(5).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  }),
});
