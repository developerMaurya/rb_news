import mongoose, { Schema, Document } from 'mongoose';

export enum JobStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  EXPIRED = 'EXPIRED',
  ARCHIVED = 'ARCHIVED',
}

export interface IJob extends Document {
  title: string;
  organization: string;
  slug: string;
  shortDescription?: string;
  description: string;
  notificationNumber?: string;
  postName?: string;
  numberOfVacancies?: number;
  eligibility?: string;
  ageLimit?: string;
  applicationFee?: string;
  importantDates?: {
    startDate?: Date;
    lastDate?: Date;
    examDate?: Date;
  };
  salary?: string;
  selectionProcess?: string;
  educationalQualification?: string;
  experience?: string;
  applicationMode: 'ONLINE' | 'OFFLINE';
  officialWebsite?: string;
  officialNotificationMedia?: mongoose.Types.ObjectId;
  applicationUrl?: string;
  source?: string;
  image?: string;
  imageUrl?: string;
  lastDate?: Date;
  category?: mongoose.Types.ObjectId;
  state?: mongoose.Types.ObjectId;
  district?: mongoose.Types.ObjectId;
  status: JobStatus;
  publishedAt?: Date;
  expiresAt?: Date;
  isFeatured: boolean;
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    title: { type: String, required: true, trim: true },
    organization: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    shortDescription: { type: String, trim: true },
    description: { type: String, required: true },
    notificationNumber: { type: String, trim: true },
    postName: { type: String, trim: true },
    numberOfVacancies: { type: Number, default: 0 },
    eligibility: { type: String, trim: true },
    ageLimit: { type: String, trim: true },
    applicationFee: { type: String, trim: true },
    importantDates: {
      startDate: { type: Date },
      lastDate: { type: Date },
      examDate: { type: Date },
    },
    lastDate: { type: Date },
    salary: { type: String, trim: true },
    selectionProcess: { type: String, trim: true },
    educationalQualification: { type: String, trim: true },
    experience: { type: String, trim: true },
    applicationMode: { type: String, enum: ['ONLINE', 'OFFLINE'], default: 'ONLINE' },
    officialWebsite: { type: String, trim: true },
    officialNotificationMedia: { type: Schema.Types.ObjectId, ref: 'Media' },
    applicationUrl: { type: String, trim: true },
    source: { type: String, trim: true, default: 'sarkarinaukri.com' },
    image: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    state: { type: Schema.Types.ObjectId, ref: 'State', index: true },
    district: { type: Schema.Types.ObjectId, ref: 'District', index: true },
    status: {
      type: String,
      enum: Object.values(JobStatus),
      default: JobStatus.DRAFT,
      index: true,
    },
    publishedAt: { type: Date },
    expiresAt: { type: Date, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    seoTitle: { type: String },
    seoDescription: { type: String },
    seoKeywords: { type: String },
  },
  { timestamps: true },
);

jobSchema.index({ status: 1, expiresAt: 1, isFeatured: -1, createdAt: -1 });

export const Job = mongoose.model<IJob>('Job', jobSchema);
