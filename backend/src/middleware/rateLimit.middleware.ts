import rateLimit from 'express-rate-limit';
import { ErrorCodes } from '../common/constants/errorCodes';

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    errorCode: ErrorCodes.RATE_LIMIT_EXCEEDED,
    errors: [],
  },
});
