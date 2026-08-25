import mongoose, { Schema, Document } from 'mongoose';

export interface ISOSAlert extends Document {
  senderId?: mongoose.Types.ObjectId;
  senderName: string;
  senderPhone: string;
  senderRole?: string;
  message: string;
  location?: string;
  ipAddress?: string;
  latitude?: number;
  longitude?: number;
  status: 'PENDING' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  createdAt: Date;
  updatedAt: Date;
}

const sosAlertSchema = new Schema<ISOSAlert>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    senderName: { type: String, required: true, trim: true },
    senderPhone: { type: String, required: true, trim: true },
    senderRole: { type: String, default: 'USER', trim: true },
    message: { type: String, required: true, trim: true },
    location: { type: String, default: 'अज्ञात स्थान (Unknown Location)', trim: true },
    ipAddress: { type: String, trim: true },
    latitude: { type: Number },
    longitude: { type: Number },
    status: {
      type: String,
      enum: ['PENDING', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'],
      default: 'PENDING',
      index: true,
    },
  },
  { timestamps: true }
);

sosAlertSchema.index({ createdAt: -1 });

export const SOSAlert = mongoose.model<ISOSAlert>('SOSAlert', sosAlertSchema);
