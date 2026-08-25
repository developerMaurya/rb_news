import mongoose, { Schema, Document } from 'mongoose';

export interface IPlan extends Document {
  name: string;
  nameHindi: string;
  price: number;
  durationDays: number;
  newsRequestLimit: number;
  isAdFree: boolean;
  features: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const planSchema = new Schema<IPlan>(
  {
    name: { type: String, required: true },
    nameHindi: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    durationDays: { type: Number, required: true, default: 1 },
    newsRequestLimit: { type: Number, required: true, default: 5 },
    isAdFree: { type: Boolean, default: false },
    features: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Plan = mongoose.model<IPlan>('Plan', planSchema);

export interface IUserSubscription extends Document {
  user: mongoose.Types.ObjectId;
  plan: mongoose.Types.ObjectId;
  startDate: Date;
  endDate: Date;
  newsRequestsUsed: number;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  createdAt: Date;
  updatedAt: Date;
}

const userSubscriptionSchema = new Schema<IUserSubscription>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plan: { type: Schema.Types.ObjectId, ref: 'Plan', required: true },
    startDate: { type: Date, required: true, default: Date.now },
    endDate: { type: Date, required: true },
    newsRequestsUsed: { type: Number, default: 0 },
    status: { type: String, enum: ['ACTIVE', 'EXPIRED', 'CANCELLED'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

export const UserSubscription = mongoose.model<IUserSubscription>('UserSubscription', userSubscriptionSchema);
