import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  LOCKED = 'LOCKED',
}

export interface IUser extends Document {
  firstName?: string;
  lastName?: string;
  displayName: string;
  name?: string;
  email: string;
  phone?: string;
  username?: string;
  password?: string;
  passwordHash: string;
  roles: mongoose.Types.ObjectId[];
  roleCodes: string[];
  role?: string;
  isReporter?: boolean;
  isSubAdmin?: boolean;
  isActive?: boolean;
  avatar?: string;
  bio?: string;
  status: UserStatus;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isKYCVerified: boolean;
  lastLoginAt?: Date;
  passwordChangedAt?: Date;
  failedLoginAttempts: number;
  lockedUntil?: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    displayName: { type: String, required: true, trim: true, default: 'User' },
    username: { type: String, unique: true, sparse: true, lowercase: true, trim: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, sparse: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    roles: [{ type: Schema.Types.ObjectId, ref: 'Role', index: true }],
    roleCodes: [{ type: String, required: true, index: true }],
    isReporter: { type: Boolean, default: false, index: true },
    isSubAdmin: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    avatar: { type: String },
    bio: { type: String, default: '' },
    status: {
      type: String,
      enum: Object.values(UserStatus),
      default: UserStatus.ACTIVE,
      index: true,
    },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    isKYCVerified: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
    passwordChangedAt: { type: Date },
    failedLoginAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

userSchema.virtual('password').set(function (val: string) {
  this.passwordHash = val;
}).get(function () {
  return this.passwordHash;
});

userSchema.virtual('role').set(function (val: string) {
  if (!this.roleCodes) this.roleCodes = [];
  if (!this.roleCodes.includes(val)) this.roleCodes.unshift(val);
}).get(function () {
  return this.roleCodes?.[0] || 'USER';
});

userSchema.pre('validate', function (next) {
  if (!this.displayName) {
    this.displayName = `${this.firstName || ''} ${this.lastName || ''}`.trim() || this.email.split('@')[0];
  }
  next();
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  this.passwordChangedAt = new Date();
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword: string): Promise<boolean> {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

export const User = mongoose.model<IUser>('User', userSchema);
