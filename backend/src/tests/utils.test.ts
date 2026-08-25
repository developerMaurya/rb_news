import { parsePagination } from '../common/utils/pagination';
import { sanitizeQueryObject, isValidObjectId } from '../common/utils/sanitize';
import { ApiError } from '../common/errors/apiError';

describe('Common Utilities Unit Tests', () => {
  describe('Pagination Utility', () => {
    it('should parse valid pagination query parameters correctly', () => {
      const parsed = parsePagination({ page: '2', limit: '10' });
      expect(parsed.page).toBe(2);
      expect(parsed.limit).toBe(10);
      expect(parsed.skip).toBe(10);

      const meta = parsed.getMeta(50);
      expect(meta).toEqual({
        page: 2,
        limit: 10,
        total: 50,
        totalPages: 5,
      });
    });

    it('should fall back to defaults when invalid parameters are provided', () => {
      const parsed = parsePagination({ page: '-1', limit: 'invalid' });
      expect(parsed.page).toBe(1);
      expect(parsed.limit).toBe(20);
      expect(parsed.skip).toBe(0);
    });

    it('should cap limit to MAX_LIMIT when exceeded', () => {
      const parsed = parsePagination({ page: '1', limit: '500' });
      expect(parsed.limit).toBe(100);
    });
  });

  describe('Sanitize Utility', () => {
    it('should strip MongoDB operators starting with $ from query objects', () => {
      const maliciousQuery = {
        category: 'politics',
        $where: 'function() { return true; }',
        nested: {
          $gt: '',
          valid: 'value',
        },
      };

      const clean = sanitizeQueryObject(maliciousQuery);
      expect(clean).toEqual({
        category: 'politics',
        nested: {
          valid: 'value',
        },
      });
    });

    it('should validate mongoose ObjectIds accurately', () => {
      expect(isValidObjectId('507f1f77bcf86cd799439011')).toBe(true);
      expect(isValidObjectId('invalid-object-id')).toBe(false);
    });
  });

  describe('ApiError Factory Methods', () => {
    it('should instantiate ApiError with proper status codes and error codes', () => {
      const err = ApiError.badRequest('Invalid parameter');
      expect(err.statusCode).toBe(400);
      expect(err.errorCode).toBe('BAD_REQUEST');
      expect(err.message).toBe('Invalid parameter');
    });
  });
});
