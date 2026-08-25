import jwt, { SignOptions } from 'jsonwebtoken';

const JWT_SECRET =
  process.env.JWT_SECRET || 'supersecretjwtkeyforjansamvadnewsplatform2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d';

export interface TokenPayload {
  userId: string;
  sessionId: string;
  roleCodes?: string[];
  displayName?: string;
  email?: string;
  status?: string;
  firstName?: string;
  type: 'access' | 'refresh';
}

export const generateAccessToken = (
  userId: string,
  sessionId: string,
  roleCodes: string[],
  userInfo?: { displayName?: string; email?: string; status?: string; firstName?: string }
): string => {
  const payload: TokenPayload = {
    userId,
    sessionId,
    roleCodes,
    displayName: userInfo?.displayName,
    email: userInfo?.email,
    status: userInfo?.status || 'ACTIVE',
    firstName: userInfo?.firstName,
    type: 'access',
  };

  const options: SignOptions = {
    expiresIn: (JWT_EXPIRES_IN as any) || '30d',
  };

  return jwt.sign(payload, JWT_SECRET, options);
};

export const generateRefreshToken = (userId: string, sessionId: string): string => {
  const payload: TokenPayload = {
    userId,
    sessionId,
    type: 'refresh',
  };

  const options: SignOptions = {
    expiresIn: (JWT_EXPIRES_IN as any) || '30d',
  };

  return jwt.sign(payload, JWT_SECRET, options);
};

export const verifyJwtToken = (token: string): TokenPayload => {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
};
