import mongoose, { Schema, Document } from 'mongoose';

export interface IGalleryItem extends Document {
  gallery: mongoose.Types.ObjectId;
  media: mongoose.Types.ObjectId;
  caption?: string;
  order: number;
  createdAt: Date;
}

const galleryItemSchema = new Schema<IGalleryItem>(
  {
    gallery: { type: Schema.Types.ObjectId, ref: 'Gallery', required: true, index: true },
    media: { type: Schema.Types.ObjectId, ref: 'Media', required: true },
    caption: { type: String },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

galleryItemSchema.index({ gallery: 1, order: 1 });

export const GalleryItem = mongoose.model<IGalleryItem>('GalleryItem', galleryItemSchema);
