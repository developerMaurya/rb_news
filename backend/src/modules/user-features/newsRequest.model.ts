import mongoose, { Schema, Document } from 'mongoose';

export interface INewsRequest extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  category: mongoose.Types.ObjectId | string;
  categoryName?: string;
  location?: string;
  shortDescription?: string;
  content: string;
  featuredImage?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  publishedNewsId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const newsRequestSchema = new Schema<INewsRequest>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    category: { type: Schema.Types.Mixed, required: true },
    categoryName: { type: String },
    location: { type: String, default: 'General' },
    shortDescription: { type: String },
    content: { type: String, required: true },
    featuredImage: { type: String },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
    rejectionReason: { type: String },
    publishedNewsId: { type: Schema.Types.ObjectId, ref: 'News' },
  },
  { timestamps: true }
);

export const NewsRequest = mongoose.model<INewsRequest>('NewsRequest', newsRequestSchema);
