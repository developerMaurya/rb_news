import { Request, Response, NextFunction } from 'express';
import { SearchService } from './search.service';
import { sendSuccess } from '../../common/utils/response';
import { getRequestParams } from '../../common/utils/request';

export const performSearch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, search, searchKeyword, page, limit, type, category, state, district, tehsil, fromDate, toDate, sort } = getRequestParams(req);

    const queryStr = search || searchKeyword || q || '';
    const isPublic = !req.user;
    const pageNum = page ? parseInt(String(page), 10) : 1;
    const limitNum = limit ? parseInt(String(limit), 10) : 20;

    const result = await SearchService.search({
      q: String(queryStr),
      page: isNaN(pageNum) ? 1 : pageNum,
      limit: isNaN(limitNum) ? 20 : Math.min(limitNum, 100),
      type: type ? String(type) : 'all',
      category: category ? String(category) : undefined,
      state: state ? String(state) : undefined,
      district: district ? String(district) : undefined,
      tehsil: tehsil ? String(tehsil) : undefined,
      fromDate: fromDate ? String(fromDate) : undefined,
      toDate: toDate ? String(toDate) : undefined,
      sort: sort ? String(sort) : undefined,
      isPublic,
    });

    return sendSuccess(res, 'Search executed successfully', result);
  } catch (error) {
    next(error);
  }
};

export const getSearchSuggestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, search, searchKeyword } = getRequestParams(req);
    const queryStr = search || searchKeyword || q || '';

    if (!queryStr || typeof queryStr !== 'string' || queryStr.trim().length === 0) {
      return sendSuccess(res, 'Suggestions retrieved', []);
    }

    const suggestions = await SearchService.getSuggestions(String(queryStr));
    return sendSuccess(res, 'Search suggestions retrieved successfully', suggestions);
  } catch (error) {
    next(error);
  }
};
