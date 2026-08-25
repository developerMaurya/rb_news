import mongoose, { Schema, Document } from 'mongoose';

export interface ISupportMessage {
  _id?: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  senderName: string;
  senderRole: string;
  message: string;
  attachmentUrl?: string;
  createdAt: Date;
}

export interface ISupportTicket extends Document {
  subject: string;
  category?: string;
  senderId: mongoose.Types.ObjectId;
  senderName: string;
  senderRole: string;
  recipientRole: string;
  recipientId?: mongoose.Types.ObjectId;
  messages: ISupportMessage[];
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdAt: Date;
  updatedAt: Date;
}

const supportTicketSchema = new Schema<ISupportTicket>(
  {
    subject: { type: String, required: true, trim: true },
    category: { type: String, default: 'EDITORIAL_SUPPORT', trim: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    senderName: { type: String, required: true, trim: true },
    senderRole: { type: String, required: true, trim: true },
    recipientRole: { type: String, default: 'ADMIN', trim: true, index: true },
    recipientId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    messages: [
      {
        senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        senderName: { type: String, required: true },
        senderRole: { type: String, required: true },
        message: { type: String, required: true },
        attachmentUrl: { type: String, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
      default: 'OPEN',
      index: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM',
    },
  },
  { timestamps: true }
);

supportTicketSchema.index({ senderId: 1, createdAt: -1 });
supportTicketSchema.index({ recipientRole: 1, createdAt: -1 });

export const SupportTicket = mongoose.model<ISupportTicket>('SupportTicket', supportTicketSchema);
