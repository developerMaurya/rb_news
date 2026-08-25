import mongoose, { Schema, Document } from 'mongoose';

export interface IAd extends Document {
  title: string;
  type: 'BANNER' | 'POPUP' | 'IN_ARTICLE';
  imageUrl: string;
  redirectUrl: string;
  locationSlot: string;
  startDate?: Date;
  endDate?: Date;
  isActive: boolean;
  impressions: number;
  clicks: number;
  createdAt: Date;
  updatedAt: Date;
}

const adSchema = new Schema<IAd>(
  {
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['BANNER', 'POPUP', 'IN_ARTICLE'],
      default: 'BANNER',
      index: true,
    },
    imageUrl: { type: String, required: true },
    redirectUrl: { type: String, required: true },
    locationSlot: { type: String, required: true, index: true },
    startDate: { type: Date, index: true },
    endDate: { type: Date, index: true },
    isActive: { type: Boolean, default: true, index: true },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
  },
  { timestamps: true },
);

adSchema.index({ isActive: 1, locationSlot: 1 });

export const Ad = mongoose.model<IAd>('Ad', adSchema);
