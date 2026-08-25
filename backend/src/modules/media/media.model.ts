import mongoose, { Schema, Document } from 'mongoose';

export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
}

export enum MediaProvider {
  CLOUDFLARE = 'CLOUDFLARE',
  LOCAL = 'LOCAL',
}

export enum MediaStatus {
  PENDING = 'PENDING',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  FAILED = 'FAILED',
  DELETED = 'DELETED',
}

export interface IMedia extends Document {
  type: MediaType;
  provider: MediaProvider;
  providerAssetId: string;
  originalFileName: string;
  contentType: string;
  fileSize?: number;
  width?: number;
  height?: number;
  duration?: number;
  status: MediaStatus;
  variants?: string[];
  deliveryUrl?: string;
  thumbnailUrl?: string;
  altText?: string;
  caption?: string;
  credit?: string;
  uploadedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const mediaSchema = new Schema<IMedia>(
  {
    type: { type: String, enum: Object.values(MediaType), required: true, index: true },
    provider: { type: String, enum: Object.values(MediaProvider), default: MediaProvider.CLOUDFLARE, index: true },
    providerAssetId: { type: String, required: true, index: true },
    originalFileName: { type: String, required: true, trim: true },
    contentType: { type: String, required: true, index: true },
    fileSize: { type: Number, default: 0 },
    width: { type: Number },
    height: { type: Number },
    duration: { type: Number },
    status: { type: String, enum: Object.values(MediaStatus), default: MediaStatus.PENDING, index: true },
    variants: [{ type: String }],
    deliveryUrl: { type: String },
    thumbnailUrl: { type: String },
    altText: { type: String, trim: true },
    caption: { type: String, trim: true },
    credit: { type: String, trim: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true },
);

mediaSchema.index({ uploadedBy: 1, type: 1, status: 1 });

export const Media = mongoose.model<IMedia>('Media', mediaSchema);
