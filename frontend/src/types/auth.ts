import { SystemRoles, SystemPermissions } from './roles';

export interface User {
  id: string;
  _id?: string;
  firstName: string;
  lastName?: string;
  displayName: string;
  email: string;
  phone?: string;
  phoneNumber?: string;
  mobileNumber?: string;
  username?: string;
  avatar?: string;
  bio?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'LOCKED' | string;
  isEmailVerified?: boolean;
  isPhoneVerified?: boolean;
  roleCodes: (SystemRoles | string)[];
  permissions?: (SystemPermissions | string)[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponseData extends AuthTokens {
  user: User;
  token?: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
  username?: string;
  phone?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
