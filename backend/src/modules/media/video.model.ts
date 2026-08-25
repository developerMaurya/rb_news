import mongoose, { Schema, Document } from 'mongoose';

export interface IVideo extends Document {
  title: string;
  slug: string;
  description?: string;
  media: mongoose.Types.ObjectId;
  thumbnail?: mongoose.Types.ObjectId;
  category?: mongoose.Types.ObjectId;
  tags?: mongoose.Types.ObjectId[];
  state?: mongoose.Types.ObjectId;
  district?: mongoose.Types.ObjectId;
  tehsil?: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  status: 'DRAFT' | 'PUBLISHED';
  publishedAt?: Date;
  isFeatured: boolean;
  isBreaking: boolean;
  views: number;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const videoSchema = new Schema<IVideo>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, trim: true },
    media: { type: Schema.Types.ObjectId, ref: 'Media', required: true, index: true },
    thumbnail: { type: Schema.Types.ObjectId, ref: 'Media' },
    category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    tags: [{ type: Schema.Types.ObjectId, ref: 'Tag' }],
    state: { type: Schema.Types.ObjectId, ref: 'State', index: true },
    district: { type: Schema.Types.ObjectId, ref: 'District', index: true },
    tehsil: { type: Schema.Types.ObjectId, ref: 'Tehsil', index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['DRAFT', 'PUBLISHED'], default: 'DRAFT', index: true },
    publishedAt: { type: Date },
    isFeatured: { type: Boolean, default: false, index: true },
    isBreaking: { type: Boolean, default: false, index: true },
    views: { type: Number, default: 0, index: true },
    seoTitle: { type: String },
    seoDescription: { type: String },
    seoKeywords: [{ type: String }],
  },
  { timestamps: true },
);

export const Video = mongoose.model<IVideo>('Video', videoSchema);
