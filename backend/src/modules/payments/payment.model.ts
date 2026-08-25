import mongoose, { Schema, Document } from 'mongoose';

export enum PaymentStatus {
  CREATED = 'CREATED',
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentPurpose {
  EPAPER_SUBSCRIPTION = 'EPAPER_SUBSCRIPTION',
  PREMIUM_MEMBERSHIP = 'PREMIUM_MEMBERSHIP',
  PAID_AD_BOOKING = 'PAID_AD_BOOKING',
  DONATION = 'DONATION',
}

export interface IPaymentOrder extends Document {
  orderId: string;
  user: mongoose.Types.ObjectId;
  amount: number;
  currency: string;
  purpose: PaymentPurpose;
  planId?: string;
  status: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISubscription extends Document {
  user: mongoose.Types.ObjectId;
  planId: string;
  planName: string;
  purpose: PaymentPurpose;
  amount: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  paymentOrder: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const paymentOrderSchema = new Schema<IPaymentOrder>(
  {
    orderId: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    purpose: { type: String, enum: Object.values(PaymentPurpose), default: PaymentPurpose.EPAPER_SUBSCRIPTION },
    planId: { type: String },
    status: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.CREATED },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

const subscriptionSchema = new Schema<ISubscription>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    planId: { type: String, required: true },
    planName: { type: String, required: true },
    purpose: { type: String, enum: Object.values(PaymentPurpose), required: true },
    amount: { type: Number, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    paymentOrder: { type: Schema.Types.ObjectId, ref: 'PaymentOrder' },
  },
  { timestamps: true },
);

export const PaymentOrder = mongoose.model<IPaymentOrder>('PaymentOrder', paymentOrderSchema);
export const Subscription = mongoose.model<ISubscription>('Subscription', subscriptionSchema);
