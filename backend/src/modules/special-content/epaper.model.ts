import mongoose, { Schema, Document } from 'mongoose';

export enum EpaperStatus {
  DRAFT = 'DRAFT',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export interface IEpaper extends Document {
  title: string;
  editionName: string;
  editionDate: Date;
  language: string;
  city?: string;
  pdfUrl?: string;
  imageUrl?: string;
  pages?: Array<{
    pageNumber: number;
    imageUrl: string;
    title?: string;
    articles?: Array<{
      headline: string;
      subHeadline?: string;
      content: string;
      author?: string;
      category?: string;
    }>;
  }>;
  state?: mongoose.Types.ObjectId;
  district?: mongoose.Types.ObjectId;
  coverImage?: mongoose.Types.ObjectId;
  pdfMedia?: mongoose.Types.ObjectId;
  pageCount: number;
  status: EpaperStatus;
  publishedAt?: Date;
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  createdAt: Date;
  updatedAt: Date;
}

const epaperSchema = new Schema<IEpaper>(
  {
    title: { type: String, required: true, trim: true },
    editionName: { type: String, required: true, trim: true, index: true },
    editionDate: { type: Date, required: true, index: true },
    language: { type: String, default: 'hi', trim: true },
    city: { type: String, trim: true, default: 'वाराणसी' },
    pdfUrl: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    pages: [
      {
        pageNumber: { type: Number },
        imageUrl: { type: String },
        title: { type: String },
        articles: [
          {
            headline: { type: String },
            subHeadline: { type: String },
            content: { type: String },
            author: { type: String },
            category: { type: String },
          },
        ],
      },
    ],
    state: { type: Schema.Types.ObjectId, ref: 'State', index: true },
    district: { type: Schema.Types.ObjectId, ref: 'District', index: true },
    coverImage: { type: Schema.Types.ObjectId, ref: 'Media' },
    pdfMedia: { type: Schema.Types.ObjectId, ref: 'Media' },
    pageCount: { type: Number, default: 1 },
    status: {
      type: String,
      enum: Object.values(EpaperStatus),
      default: EpaperStatus.DRAFT,
      index: true,
    },
    publishedAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    seoTitle: { type: String },
    seoDescription: { type: String },
    seoKeywords: { type: String },
  },
  { timestamps: true },
);

epaperSchema.index({ editionDate: -1, status: 1, editionName: 1 });
epaperSchema.index({ editionName: 1, editionDate: 1, state: 1, district: 1, status: 1 });

export const Epaper = mongoose.model<IEpaper>('Epaper', epaperSchema);
