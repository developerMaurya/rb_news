import mongoose, { Schema, Document } from 'mongoose';

export enum BreakingNewsStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  EXPIRED = 'EXPIRED',
}

export interface IBreakingNews extends Document {
  headline: string;
  title?: string;
  shortText?: string;
  description?: string;
  image?: string;
  imageUrl?: string;
  place?: string;
  district?: string;
  state?: string;
  category?: string;
  theme?: string;
  linkUrl?: string;
  featuredImage?: mongoose.Types.ObjectId;
  news?: mongoose.Types.ObjectId;
  priority: number;
  displayOrder: number;
  status: BreakingNewsStatus;
  startsAt: Date;
  expiresAt: Date;
  isActive: boolean;
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const breakingNewsSchema = new Schema<IBreakingNews>(
  {
    headline: { type: String, required: true, trim: true },
    title: { type: String, trim: true },
    shortText: { type: String, trim: true },
    description: { type: String, trim: true },
    image: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    place: { type: String, trim: true },
    district: { type: String, trim: true },
    state: { type: String, trim: true },
    category: { type: String, trim: true },
    theme: { type: String, trim: true, default: 'red' },
    linkUrl: { type: String, trim: true },
    featuredImage: { type: Schema.Types.ObjectId, ref: 'Media', index: true },
    news: { type: Schema.Types.ObjectId, ref: 'News', index: true },
    priority: { type: Number, default: 0, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    status: {
      type: String,
      enum: Object.values(BreakingNewsStatus),
      default: BreakingNewsStatus.ACTIVE,
      index: true,
    },
    startsAt: { type: Date, required: true, default: Date.now, index: true },
    expiresAt: { type: Date, required: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

breakingNewsSchema.index({ isActive: 1, status: 1, expiresAt: 1, priority: -1, displayOrder: 1 });

export const BreakingNews = mongoose.model<IBreakingNews>('BreakingNews', breakingNewsSchema);
