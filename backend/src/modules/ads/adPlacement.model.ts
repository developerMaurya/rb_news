import mongoose, { Schema, Document } from 'mongoose';

export interface IAdPlacement extends Document {
  key: string;
  name: string;
  description?: string;
  enabled: boolean;
  allowedTypes: Array<'BANNER' | 'NATIVE' | 'VIDEO' | 'HTML' | 'SCRIPT' | 'CUSTOM'>;
  maxAds: number;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const adPlacementSchema = new Schema<IAdPlacement>(
  {
    key: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String },
    enabled: { type: Boolean, default: true, index: true },
    allowedTypes: [
      {
        type: String,
        enum: ['BANNER', 'NATIVE', 'VIDEO', 'HTML', 'SCRIPT', 'CUSTOM'],
        default: 'BANNER',
      },
    ],
    maxAds: { type: Number, default: 5 },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const AdPlacement = mongoose.model<IAdPlacement>('AdPlacement', adPlacementSchema);
