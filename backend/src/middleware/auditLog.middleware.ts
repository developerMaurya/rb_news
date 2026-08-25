import { Request, Response, NextFunction } from 'express';
import { AuditLog } from '../modules/audit/auditLog.model';

export const auditLogMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Skip static assets or health check endpoints if any
  if (req.originalUrl.includes('/health') || req.originalUrl.includes('/favicon.ico')) {
    return next();
  }

  const startTime = Date.now();

  res.on('finish', () => {
    // Record log asynchronously after response finish to avoid blocking API latency
    const durationMs = Date.now() - startTime;
    const ipAddress =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip ||
      req.socket.remoteAddress ||
      '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Unknown Client';

    const userId = (req as any).user?.id || (req as any).user?._id;

    // Sanitize body to remove passwords
    const sanitizedBody = { ...req.body };
    if (sanitizedBody.password) sanitizedBody.password = '[REDACTED]';
    if (sanitizedBody.token) sanitizedBody.token = '[REDACTED]';

    AuditLog.create({
      user: userId || null,
      action: `${req.method} ${req.originalUrl.split('?')[0]}`,
      resource: req.baseUrl || 'API',
      resourceId: req.params?.id || undefined,
      details: {
        method: req.method,
        endpoint: req.originalUrl,
        query: req.query,
        body: sanitizedBody,
        statusCode: res.statusCode,
        durationMs,
      },
      ipAddress,
      userAgent,
    }).catch((err) => {
      console.error('⚠️ Failed to save audit log entry:', err?.message);
    });
  });

  next();
};
