import { parseFlexibleDate } from './date';

export interface PaginationOptions {
  pageNum: number;
  limitNum: number;
  skipNum: number;
  isUnlimited: boolean;
}

/**
 * Normalizes pagination options from request parameters.
 * Supports limit: 0 as unlimited results (isUnlimited = true).
 */
export const buildPaginationOptions = (params: Record<string, any> = {}): PaginationOptions => {
  const { page = 1, limit = 10 } = params;

  const pageNum = Math.max(1, Number(page) || 1);

  let limitNum = 10;
  let isUnlimited = false;

  if (limit !== undefined && limit !== null && limit !== '' && !isNaN(Number(limit))) {
    const parsedL = Number(limit);
    if (parsedL === 0) {
      limitNum = 0;
      isUnlimited = true;
    } else {
      limitNum = Math.max(1, Math.min(500, parsedL));
    }
  }

  const skipNum = limitNum > 0 ? (pageNum - 1) * limitNum : 0;

  return {
    pageNum,
    limitNum,
    skipNum,
    isUnlimited,
  };
};

/**
 * Builds MongoDB date range filter query based on startDate, endDate, or date input.
 * Multi-field enabled by default: checks publishedAt, createdAt, and updatedAt!
 */
export const buildDateRangeFilter = (
  startDateInput?: string,
  endDateInput?: string,
  keywordInput?: string,
  dateField: string = 'publishedAt',
  multiField: boolean = true,
): Record<string, any> => {
  const rawDateStr = String(startDateInput || endDateInput || keywordInput || '').trim();
  if (!rawDateStr || rawDateStr === 'null' || rawDateStr === 'undefined' || rawDateStr === 'all') {
    return {};
  }

  const kw = rawDateStr.toLowerCase();
  const now = new Date();
  let start: Date | null = null;
  let end: Date | null = null;

  // Date Keyword Shortcuts ('today', 'आज', 'yesterday', 'कल')
  if (kw === 'today' || kw === 'आज') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  } else if (kw === 'yesterday' || kw === 'कल') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 59, 59, 999);
  } else {
    start = parseFlexibleDate(startDateInput || rawDateStr, false);
    end = parseFlexibleDate(endDateInput || rawDateStr, true);
  }

  if (!start && !end) return {};

  const buildRange = (field: string) => {
    const range: Record<string, any> = {};
    if (start) range.$gte = start;
    if (end) range.$lte = end;
    return { [field]: range };
  };

  if (multiField) {
    return {
      $or: [
        buildRange('publishedAt'),
        buildRange('createdAt'),
        buildRange('updatedAt'),
      ],
    };
  }

  return buildRange(dateField);
};

/**
 * Builds MongoDB search regex query across text fields, slug, and keywords array.
 */
export const buildSearchFilter = (
  keywordInput?: string,
  searchFields: string[] = ['title', 'titleHindi', 'slug', 'shortDescription', 'content', 'seoKeywords'],
): Record<string, any> => {
  if (!keywordInput || String(keywordInput).trim() === '' || String(keywordInput).trim() === 'null') {
    return {};
  }

  const kw = String(keywordInput).trim();
  const lowerKw = kw.toLowerCase();

  // Omit date shortcut terms from text search regex
  if (['today', 'आज', 'yesterday', 'कल'].includes(lowerKw)) {
    return {};
  }

  const searchRegex = new RegExp(kw, 'i');

  return {
    $or: searchFields.map((field) => ({ [field]: searchRegex })),
  };
};
