import mongoose, { Schema, Document } from 'mongoose';

export enum ZodiacSign {
  ARIES = 'ARIES',
  TAURUS = 'TAURUS',
  GEMINI = 'GEMINI',
  CANCER = 'CANCER',
  LEO = 'LEO',
  VIRGO = 'VIRGO',
  LIBRA = 'LIBRA',
  SCORPIO = 'SCORPIO',
  SAGITTARIUS = 'SAGITTARIUS',
  CAPRICORN = 'CAPRICORN',
  AQUARIUS = 'AQUARIUS',
  PISCES = 'PISCES',
}

export const ZODIAC_HINDI_NAMES: Record<ZodiacSign, string> = {
  [ZodiacSign.ARIES]: 'मेष',
  [ZodiacSign.TAURUS]: 'वृषभ',
  [ZodiacSign.GEMINI]: 'मिथुन',
  [ZodiacSign.CANCER]: 'कर्क',
  [ZodiacSign.LEO]: 'सिंह',
  [ZodiacSign.VIRGO]: 'कन्या',
  [ZodiacSign.LIBRA]: 'तुला',
  [ZodiacSign.SCORPIO]: 'वृश्चिक',
  [ZodiacSign.SAGITTARIUS]: 'धनु',
  [ZodiacSign.CAPRICORN]: 'मकर',
  [ZodiacSign.AQUARIUS]: 'कुंभ',
  [ZodiacSign.PISCES]: 'मीन',
};

export interface IHoroscope extends Document {
  zodiacSign: ZodiacSign;
  signHindi?: string;
  date: Date;
  title?: string;
  prediction: string;
  career?: string;
  finance?: string;
  health?: string;
  love?: string;
  family?: string;
  luckyNumber?: number;
  luckyColor?: string;
  rating?: number;
  status: 'DRAFT' | 'PUBLISHED';
  author?: mongoose.Types.ObjectId;
  publishedAt?: Date;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  createdAt: Date;
  updatedAt: Date;
}

const horoscopeSchema = new Schema<IHoroscope>(
  {
    zodiacSign: {
      type: String,
      enum: Object.values(ZodiacSign),
      required: true,
      index: true,
    },
    signHindi: { type: String, trim: true },
    date: { type: Date, required: true, index: true },
    title: { type: String, trim: true },
    prediction: { type: String, required: true },
    career: { type: String },
    finance: { type: String },
    health: { type: String },
    love: { type: String },
    family: { type: String },
    luckyNumber: { type: Number },
    luckyColor: { type: String, trim: true },
    rating: { type: Number, min: 1, max: 5 },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED'],
      default: 'DRAFT',
      index: true,
    },
    author: { type: Schema.Types.ObjectId, ref: 'User' },
    publishedAt: { type: Date },
    seoTitle: { type: String },
    seoDescription: { type: String },
    seoKeywords: { type: String },
  },
  { timestamps: true },
);

// Prevent duplicate horoscope records for the exact same date + zodiacSign
horoscopeSchema.index({ zodiacSign: 1, date: 1 }, { unique: true });
horoscopeSchema.index({ date: -1, status: 1 });

export const Horoscope = mongoose.model<IHoroscope>('Horoscope', horoscopeSchema);
