import mongoose, { Schema, Document } from 'mongoose';

export enum NewsStatus {
  DRAFT = 'DRAFT',
  TESTING = 'TESTING',
  SUBMITTED = 'SUBMITTED',
  IN_REVIEW = 'IN_REVIEW',
  CHANGES_REQUESTED = 'CHANGES_REQUESTED',
  APPROVED = 'APPROVED',
  PUBLISHED = 'PUBLISHED',
  UNPUBLISHED = 'UNPUBLISHED',
  REJECTED = 'REJECTED',
  ARCHIVED = 'ARCHIVED',
}

export interface INews extends Document {
  title: string;
  titleHindi?: string;
  slug: string;
  subject?: any;
  shortDescription?: string;
  content: string;
  excerpt?: string;
  featuredImage?: string;
  image?: string;
  imageUrl?: string;
  youtubeVideoUrl?: string;
  place?: any;
  address?: any;
  author: mongoose.Types.ObjectId;
  category: any;
  subCategory?: any;
  tags?: any[];
  state?: any;
  district?: any;
  tehsil?: any;
  status: NewsStatus;
  rejectionReason?: string;
  editorNotes?: string;
  publishedAt?: Date;
  scheduledAt?: Date;
  archivedAt?: Date;
  isBreaking: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  allowComments: boolean;
  views: number;
  shares: number;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const newsSchema = new Schema<INews>(
  {
    title: { type: String, required: true, trim: true },
    titleHindi: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    subject: { type: Schema.Types.Mixed },
    shortDescription: { type: String, trim: true },
    content: { type: String, required: true },
    excerpt: { type: String, trim: true },
    featuredImage: { type: String },
    image: { type: String },
    imageUrl: { type: String },
    youtubeVideoUrl: { type: String },
    place: { type: Schema.Types.Mixed },
    address: { type: Schema.Types.Mixed },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: Schema.Types.Mixed, required: true, index: true },
    subCategory: { type: Schema.Types.Mixed, index: true },
    tags: [{ type: Schema.Types.Mixed, index: true }],
    state: { type: Schema.Types.Mixed, index: true },
    district: { type: Schema.Types.Mixed, index: true },
    tehsil: { type: Schema.Types.Mixed, index: true },
    status: {
      type: String,
      enum: Object.values(NewsStatus),
      default: NewsStatus.DRAFT,
      index: true,
    },
    rejectionReason: { type: String },
    editorNotes: { type: String },
    publishedAt: { type: Date, index: true },
    scheduledAt: { type: Date, index: true },
    archivedAt: { type: Date, index: true },
    isBreaking: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false, index: true },
    allowComments: { type: Boolean, default: true },
    views: { type: Number, default: 0, index: true },
    shares: { type: Number, default: 0 },
    seoTitle: { type: String },
    seoDescription: { type: String },
    seoKeywords: [{ type: String }],
    canonicalUrl: { type: String },
    ogTitle: { type: String },
    ogDescription: { type: String },
    ogImage: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

// Indexes
newsSchema.index({ status: 1, publishedAt: -1 });
newsSchema.index({ category: 1, status: 1, publishedAt: -1 });
newsSchema.index({ state: 1, district: 1, status: 1, publishedAt: -1 });
newsSchema.index({ isBreaking: 1, status: 1, publishedAt: -1 });
newsSchema.index({ isFeatured: 1, status: 1, publishedAt: -1 });
newsSchema.index({ title: 'text', shortDescription: 'text', content: 'text' });

export const News = mongoose.model<INews>('News', newsSchema);
