import { Request } from 'express';
import { AuditLog } from '../../modules/audit/auditLog.model';

export interface AuditParams {
  actorUserId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  req?: Request;
  details?: Record<string, unknown>;
}

const SENSITIVE_KEYS = [
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'secret',
  'apiToken',
  'privateKey',
  'apiKey',
];

const sanitizeMetadata = (obj: any): any => {
  if (!obj || typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map(sanitizeMetadata);
  }

  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.some((s) => key.toLowerCase().includes(s.toLowerCase()))) {
      clean[key] = '[REDACTED]';
    } else if (value && typeof value === 'object') {
      clean[key] = sanitizeMetadata(value);
    } else {
      clean[key] = value;
    }
  }
  return clean;
};

export const logAudit = async (params: AuditParams): Promise<void> => {
  try {
    const { actorUserId, action, resource, resourceId, req, details } = params;

    const ipAddress = req?.ip || req?.socket.remoteAddress;
    const userAgent = req?.headers['user-agent'];
    const sanitizedDetails = sanitizeMetadata(details);

    await AuditLog.create({
      user: actorUserId,
      action,
      resource,
      resourceId,
      details: sanitizedDetails,
      ipAddress,
      userAgent,
    });
  } catch (error) {
    console.error('⚠️ Failed to write audit log entry:', error);
  }
};
