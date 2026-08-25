import { PaginationMeta } from './response';
import { getRequestParams } from './request';

export interface ParsedPagination {
  page: number;
  limit: number;
  skip: number;
  getMeta: (total: number) => PaginationMeta;
}

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 500;

export const parsePagination = (input: Record<string, unknown> | any): ParsedPagination => {
  const extracted = input && (input.body || input.query || input.params) ? getRequestParams(input) : (input || {});
  const { page: reqPage, limit: reqLimit } = extracted;

  const rawPage = parseInt(String(reqPage), 10);
  const rawLimit = parseInt(String(reqLimit), 10);

  const page = !isNaN(rawPage) && rawPage > 0 ? rawPage : DEFAULT_PAGE;

  let limit = DEFAULT_LIMIT;
  if (!isNaN(rawLimit)) {
    if (rawLimit === 0) {
      limit = 0; // 0 means unlimited / no pagination cap
    } else if (rawLimit > 0) {
      limit = Math.min(rawLimit, MAX_LIMIT);
    }
  }

  const skip = limit > 0 ? (page - 1) * limit : 0;

  const getMeta = (total: number): PaginationMeta => ({
    page,
    limit,
    total,
    totalPages: limit > 0 ? Math.ceil(total / limit) || (total > 0 ? 1 : 0) : (total > 0 ? 1 : 0),
  });

  return {
    page,
    limit,
    skip,
    getMeta,
  };
};
