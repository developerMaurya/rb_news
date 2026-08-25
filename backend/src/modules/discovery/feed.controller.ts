import { Request, Response, NextFunction } from 'express';
import { FeedService } from './feed.service';
import { BreakingNews, BreakingNewsStatus } from '../special-content/breakingNews.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getLatestNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, page, getMeta } = parsePagination(req);
    const { category, state, district, tehsil, tag } = getRequestParams(req);

    const result = await FeedService.getLatest({
      page,
      limit,
      category: category ? String(category) : undefined,
      state: state ? String(state) : undefined,
      district: district ? String(district) : undefined,
      tehsil: tehsil ? String(tehsil) : undefined,
      tag: tag ? String(tag) : undefined,
    });

    return sendPaginated(res, 'Latest news retrieved successfully', result.news, getMeta(result.total));
  } catch (error) {
    next(error);
  }
};

export const getFeaturedNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, page, getMeta } = parsePagination(req);
    const { category, state, district } = getRequestParams(req);

    const result = await FeedService.getFeatured({
      page,
      limit,
      category: category ? String(category) : undefined,
      state: state ? String(state) : undefined,
      district: district ? String(district) : undefined,
    });

    return sendPaginated(res, 'Featured news retrieved successfully', result.news, getMeta(result.total));
  } catch (error) {
    next(error);
  }
};

export const getBreakingNewsFeed = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const now = new Date();
    const breaking = await BreakingNews.find({
      isActive: true,
      status: BreakingNewsStatus.ACTIVE,
      startsAt: { $lte: now },
      expiresAt: { $gt: now },
    })
      .sort({ priority: -1, displayOrder: 1, createdAt: -1 })
      .limit(10)
      .populate('news', 'title titleHindi slug shortDescription publishedAt');

    return sendSuccess(res, 'Breaking news feed retrieved successfully', breaking);
  } catch (error) {
    next(error);
  }
};

export const getCategoryNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);
    const { limit, page, getMeta } = parsePagination(req);

    const result = await FeedService.getCategoryFeed(String(slug), { page, limit });

    return sendPaginated(
      res,
      `News for category '${result.category.name}' retrieved`,
      result.news,
      getMeta(result.total),
    );
  } catch (error) {
    next(error);
  }
};

export const getStateNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);
    const { limit, page, getMeta } = parsePagination(req);

    const result = await FeedService.getStateFeed(String(slug), { page, limit });

    return sendPaginated(
      res,
      `News for state '${result.state.name}' retrieved`,
      result.news,
      getMeta(result.total),
    );
  } catch (error) {
    next(error);
  }
};

export const getDistrictNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);
    const { limit, page, getMeta } = parsePagination(req);

    const result = await FeedService.getDistrictFeed(String(slug), { page, limit });

    return sendPaginated(
      res,
      `News for district '${result.district.name}' retrieved`,
      result.news,
      getMeta(result.total),
    );
  } catch (error) {
    next(error);
  }
};

export const getTehsilNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);
    const { limit, page, getMeta } = parsePagination(req);

    const result = await FeedService.getTehsilFeed(String(slug), { page, limit });

    return sendPaginated(
      res,
      `News for tehsil '${result.tehsil.name}' retrieved`,
      result.news,
      getMeta(result.total),
    );
  } catch (error) {
    next(error);
  }
};

export const getRelatedNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, limit } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const limitNum = limit ? parseInt(String(limit), 10) : 6;
    const related = await FeedService.getRelatedNews(String(id), isNaN(limitNum) ? 6 : limitNum);

    return sendSuccess(res, 'Related news retrieved successfully', related);
  } catch (error) {
    next(error);
  }
};
