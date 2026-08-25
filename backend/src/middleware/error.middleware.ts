import { Request, Response, NextFunction } from 'express';
import { ErrorCodes } from '../common/constants/errorCodes';
import { sendError } from '../common/utils/response';

export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  let statusCode = err.statusCode || 500;
  let errorCode = err.errorCode || ErrorCodes.INTERNAL_SERVER_ERROR;
  let message = err.message || 'An unexpected error occurred';
  let errors = err.errors || [];

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    statusCode = 422;
    errorCode = ErrorCodes.VALIDATION_ERROR;
    message = 'Database validation error';
    errors = Object.values(err.errors || {}).map((e: unknown) => {
      const errObj = e as { path?: string; message?: string };
      return {
        field: errObj.path || 'field',
        message: errObj.message || 'Validation error',
      };
    });
  }

  // Mongoose Cast Error (Invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    errorCode = ErrorCodes.BAD_REQUEST;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose Duplicate Key Error
  if (err.code === 11000) {
    statusCode = 409;
    errorCode = ErrorCodes.CONFLICT;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists`;
  }

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    console.error('💥 Internal Error Stack:', err.stack);
  }

  return sendError(res, message, errorCode, errors, statusCode);
};
