import mongoose, { Schema, Document } from 'mongoose';

export interface IGallery extends Document {
  title: string;
  slug: string;
  description?: string;
  coverMedia?: mongoose.Types.ObjectId;
  category?: mongoose.Types.ObjectId;
  state?: mongoose.Types.ObjectId;
  district?: mongoose.Types.ObjectId;
  tehsil?: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  status: 'DRAFT' | 'PUBLISHED';
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const gallerySchema = new Schema<IGallery>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, trim: true },
    coverMedia: { type: Schema.Types.ObjectId, ref: 'Media' },
    category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    state: { type: Schema.Types.ObjectId, ref: 'State', index: true },
    district: { type: Schema.Types.ObjectId, ref: 'District', index: true },
    tehsil: { type: Schema.Types.ObjectId, ref: 'Tehsil', index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['DRAFT', 'PUBLISHED'], default: 'DRAFT', index: true },
    publishedAt: { type: Date },
  },
  { timestamps: true },
);

export const Gallery = mongoose.model<IGallery>('Gallery', gallerySchema);
