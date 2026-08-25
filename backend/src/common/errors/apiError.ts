import { ErrorCodes } from '../constants/errorCodes';

export class ApiError extends Error {
  public statusCode: number;
  public errorCode: string;
  public errors: unknown[];

  constructor(
    message: string,
    statusCode: number = 500,
    errorCode: string = ErrorCodes.INTERNAL_SERVER_ERROR,
    errors: unknown[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.errors = errors;
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  static badRequest(message: string, errors: unknown[] = []): ApiError {
    return new ApiError(message, 400, ErrorCodes.BAD_REQUEST, errors);
  }

  static unauthorized(message: string = 'Unauthorized access'): ApiError {
    return new ApiError(message, 401, ErrorCodes.UNAUTHORIZED);
  }

  static forbidden(message: string = 'Forbidden resource access'): ApiError {
    return new ApiError(message, 403, ErrorCodes.FORBIDDEN);
  }

  static notFound(message: string = 'Requested resource not found'): ApiError {
    return new ApiError(message, 404, ErrorCodes.NOT_FOUND);
  }

  static validationError(message: string, errors: unknown[] = []): ApiError {
    return new ApiError(message, 422, ErrorCodes.VALIDATION_ERROR, errors);
  }

  static internal(message: string = 'Internal server error'): ApiError {
    return new ApiError(message, 500, ErrorCodes.INTERNAL_SERVER_ERROR);
  }
}
