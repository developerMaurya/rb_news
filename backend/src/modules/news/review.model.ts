import mongoose, { Schema, Document } from 'mongoose';

export enum ReviewStatus {
  PENDING = 'PENDING',
  IN_REVIEW = 'IN_REVIEW',
  CHANGES_REQUESTED = 'CHANGES_REQUESTED',
  REJECTED = 'REJECTED',
  APPROVED = 'APPROVED',
  PUBLISHED = 'PUBLISHED',
  UNPUBLISHED = 'UNPUBLISHED',
}

export interface IReview extends Document {
  newsId: mongoose.Types.ObjectId;
  reviewerId: mongoose.Types.ObjectId;
  status: ReviewStatus;
  comment?: string;
  testResults?: {
    passed: boolean;
    errors: string[];
    warnings: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    newsId: { type: Schema.Types.ObjectId, ref: 'News', required: true, index: true },
    reviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: {
      type: String,
      enum: Object.values(ReviewStatus),
      default: ReviewStatus.PENDING,
      index: true,
    },
    comment: { type: String, trim: true },
    testResults: {
      passed: { type: Boolean, default: false },
      errors: [{ type: String }],
      warnings: [{ type: String }],
    },
  },
  { timestamps: true },
);

reviewSchema.index({ newsId: 1, createdAt: -1 });

export const Review = mongoose.model<IReview>('Review', reviewSchema);
