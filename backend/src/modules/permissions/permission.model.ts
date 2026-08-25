import mongoose, { Schema, Document } from 'mongoose';

export interface IPermission extends Document {
  code: string;
  module: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const permissionSchema = new Schema<IPermission>(
  {
    code: { type: String, required: true, unique: true, index: true },
    module: { type: String, required: true, index: true },
    description: { type: String },
  },
  { timestamps: true },
);

export const Permission = mongoose.model<IPermission>('Permission', permissionSchema);
