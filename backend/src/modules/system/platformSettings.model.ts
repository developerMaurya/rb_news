import mongoose, { Schema, Document } from 'mongoose';
import { maskSecret, decryptCredential } from '../../common/utils/crypto';

export type PlatformSettingsCategory =
  | 'general'
  | 'branding'
  | 'domain'
  | 'seo'
  | 'homepage'
  | 'media'
  | 'notifications'
  | 'ads'
  | 'analytics'
  | 'system'
  | 'features'
  | 'integrations';

export interface IPlatformSettings extends Document {
  category: PlatformSettingsCategory;
  key: string;
  publicConfig: Record<string, unknown>;
  encryptedCredentials?: Record<string, string>; // Encrypted ciphertext hex
  isConfigured: boolean;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  getMaskedResponse(): Record<string, unknown>;
}

const platformSettingsSchema = new Schema<IPlatformSettings>(
  {
    category: {
      type: String,
      required: true,
      enum: [
        'general',
        'branding',
        'domain',
        'seo',
        'homepage',
        'media',
        'notifications',
        'ads',
        'analytics',
        'system',
        'features',
        'integrations',
      ],
      index: true,
    },
    key: { type: String, required: true, unique: true, index: true },
    publicConfig: { type: Schema.Types.Mixed, default: {} },
    encryptedCredentials: { type: Schema.Types.Mixed, default: {} },
    isConfigured: { type: Boolean, default: false },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

platformSettingsSchema.methods.getMaskedResponse = function (this: IPlatformSettings): Record<string, unknown> {
  const maskedCredentials: Record<string, unknown> = {};

  if (this.encryptedCredentials) {
    for (const [credKey, cipherHex] of Object.entries(this.encryptedCredentials)) {
      if (cipherHex) {
        const decrypted = decryptCredential(cipherHex);
        maskedCredentials[credKey] = maskSecret(decrypted);
      } else {
        maskedCredentials[credKey] = '';
      }
    }
  }

  return {
    key: this.key,
    category: this.category,
    isConfigured: this.isConfigured,
    publicConfig: this.publicConfig,
    credentials: maskedCredentials, // Masked representation, never plaintext!
    updatedAt: this.updatedAt,
  };
};

export const PlatformSettings = mongoose.model<IPlatformSettings>(
  'PlatformSettings',
  platformSettingsSchema,
);
