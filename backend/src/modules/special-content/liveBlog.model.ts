import mongoose, { Schema, Document } from 'mongoose';

export enum LiveBlogStatus {
  DRAFT = 'DRAFT',
  READY = 'READY',
  LIVE = 'LIVE',
  ENDED = 'ENDED',
  ARCHIVED = 'ARCHIVED',
}

export interface ILiveBlog extends Document {
  title: string;
  slug: string;
  description?: string;
  featuredImage?: mongoose.Types.ObjectId;
  category?: mongoose.Types.ObjectId;
  tags: mongoose.Types.ObjectId[];
  state?: mongoose.Types.ObjectId;
  district?: mongoose.Types.ObjectId;
  tehsil?: mongoose.Types.ObjectId;
  status: LiveBlogStatus;
  startedAt?: Date;
  endedAt?: Date;
  isLive: boolean;
  author: mongoose.Types.ObjectId;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const liveBlogSchema = new Schema<ILiveBlog>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, trim: true },
    featuredImage: { type: Schema.Types.ObjectId, ref: 'Media' },
    category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    tags: [{ type: Schema.Types.ObjectId, ref: 'Tag' }],
    state: { type: Schema.Types.ObjectId, ref: 'State', index: true },
    district: { type: Schema.Types.ObjectId, ref: 'District', index: true },
    tehsil: { type: Schema.Types.ObjectId, ref: 'Tehsil', index: true },
    status: {
      type: String,
      enum: Object.values(LiveBlogStatus),
      default: LiveBlogStatus.DRAFT,
      index: true,
    },
    startedAt: { type: Date },
    endedAt: { type: Date },
    isLive: { type: Boolean, default: false, index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    seoTitle: { type: String },
    seoDescription: { type: String },
    seoKeywords: { type: String },
    canonicalUrl: { type: String },
    ogTitle: { type: String },
    ogDescription: { type: String },
    ogImage: { type: String },
  },
  { timestamps: true },
);

liveBlogSchema.index({ status: 1, isLive: 1, createdAt: -1 });

export const LiveBlog = mongoose.model<ILiveBlog>('LiveBlog', liveBlogSchema);
