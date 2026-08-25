import mongoose, { Schema, Document } from 'mongoose';

export enum SchemeStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  EXPIRED = 'EXPIRED',
  ARCHIVED = 'ARCHIVED',
}

export interface IGovernmentScheme extends Document {
  title: string;
  slug: string;
  department?: string;
  description: string;
  benefits?: string;
  eligibility?: string;
  requiredDocuments?: string;
  applicationProcess?: string;
  applicationUrl?: string;
  officialWebsite?: string;
  helpline?: string;
  startDate?: Date;
  endDate?: Date;
  state?: mongoose.Types.ObjectId;
  district?: mongoose.Types.ObjectId;
  category?: mongoose.Types.ObjectId;
  status: SchemeStatus;
  isFeatured: boolean;
  publishedAt?: Date;
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  createdAt: Date;
  updatedAt: Date;
}

const governmentSchemeSchema = new Schema<IGovernmentScheme>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    department: { type: String, trim: true, index: true },
    description: { type: String, required: true },
    benefits: { type: String },
    eligibility: { type: String },
    requiredDocuments: { type: String },
    applicationProcess: { type: String },
    applicationUrl: { type: String, trim: true },
    officialWebsite: { type: String, trim: true },
    helpline: { type: String, trim: true },
    startDate: { type: Date },
    endDate: { type: Date, index: true },
    state: { type: Schema.Types.ObjectId, ref: 'State', index: true },
    district: { type: Schema.Types.ObjectId, ref: 'District', index: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    status: {
      type: String,
      enum: Object.values(SchemeStatus),
      default: SchemeStatus.DRAFT,
      index: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    publishedAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    seoTitle: { type: String },
    seoDescription: { type: String },
    seoKeywords: { type: String },
  },
  { timestamps: true },
);

governmentSchemeSchema.index({ status: 1, isFeatured: -1, createdAt: -1 });

export const GovernmentScheme = mongoose.model<IGovernmentScheme>(
  'GovernmentScheme',
  governmentSchemeSchema,
);
