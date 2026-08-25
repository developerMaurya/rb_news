import mongoose, { Schema, Document } from 'mongoose';

export interface INewsletterSubscriber extends Document {
  email: string;
  source: string;
  status: string;
  ipAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

const newsletterSubscriberSchema = new Schema<INewsletterSubscriber>(
  {
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    source: { type: String, default: 'FOOTER_SIGNUP', trim: true },
    status: { type: String, enum: ['ACTIVE', 'UNSUBSCRIBED', 'PENDING'], default: 'ACTIVE' },
    ipAddress: { type: String, trim: true },
  },
  { timestamps: true }
);

newsletterSubscriberSchema.index({ email: 1 }, { unique: true });

export const NewsletterSubscriber = mongoose.model<INewsletterSubscriber>(
  'NewsletterSubscriber',
  newsletterSubscriberSchema
);
