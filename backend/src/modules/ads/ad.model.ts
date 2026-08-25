import mongoose, { Schema, Document } from 'mongoose';

export interface IAdTargeting {
  platform?: 'ALL' | 'WEB' | 'APP';
  category?: mongoose.Types.ObjectId;
  state?: mongoose.Types.ObjectId;
  district?: mongoose.Types.ObjectId;
  tehsil?: mongoose.Types.ObjectId;
}

export interface IAd extends Document {
  name: string;
  type: 'BANNER' | 'NATIVE' | 'VIDEO' | 'HTML' | 'SCRIPT' | 'CUSTOM';
  placement: mongoose.Types.ObjectId;
  creativeMedia?: mongoose.Types.ObjectId;
  targetUrl?: string;
  customCode?: string;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'EXPIRED';
  startAt: Date;
  endAt: Date;
  priority: number;
  targeting: IAdTargeting;
  impressionCount: number;
  clickCount: number;
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const adSchema = new Schema<IAd>(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['BANNER', 'NATIVE', 'VIDEO', 'HTML', 'SCRIPT', 'CUSTOM'],
      required: true,
      index: true,
    },
    placement: { type: Schema.Types.ObjectId, ref: 'AdPlacement', required: true, index: true },
    creativeMedia: { type: Schema.Types.ObjectId, ref: 'Media' },
    targetUrl: { type: String },
    customCode: { type: String },
    status: {
      type: String,
      enum: ['DRAFT', 'ACTIVE', 'PAUSED', 'EXPIRED'],
      default: 'DRAFT',
      index: true,
    },
    startAt: { type: Date, required: true, index: true },
    endAt: { type: Date, required: true, index: true },
    priority: { type: Number, default: 0, index: true },
    targeting: {
      platform: { type: String, enum: ['ALL', 'WEB', 'APP'], default: 'ALL', index: true },
      category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
      state: { type: Schema.Types.ObjectId, ref: 'State', index: true },
      district: { type: Schema.Types.ObjectId, ref: 'District', index: true },
      tehsil: { type: Schema.Types.ObjectId, ref: 'Tehsil', index: true },
    },
    impressionCount: { type: Number, default: 0 },
    clickCount: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export const Ad = mongoose.model<IAd>('Ad', adSchema);
