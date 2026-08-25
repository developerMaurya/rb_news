import { Response } from 'express';
import { ErrorCodes } from '../constants/errorCodes';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const sendSuccess = <T>(
  res: Response,
  message: string,
  data: T,
  statusCode: number = 200,
): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendPaginated = <T>(
  res: Response,
  message: string,
  data: T[],
  pagination: PaginationMeta,
  statusCode: number = 200,
): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination,
  });
};

export const sendPaginatedOrStandard = <T>(
  res: Response,
  message: string,
  data: T,
  pagination?: PaginationMeta | null,
  statusCode: number = 200,
): Response => {
  if (!pagination || pagination.limit === 0) {
    return sendSuccess(res, message, data, statusCode);
  }
  return sendPaginated(res, message, data as any, pagination, statusCode);
};

export const sendError = (
  res: Response,
  message: string,
  errorCode: string = ErrorCodes.INTERNAL_SERVER_ERROR,
  errors: unknown[] = [],
  statusCode: number = 500,
): Response => {
  return res.status(statusCode).json({
    success: false,
    message,
    errorCode,
    errors,
  });
};
