import { Request, Response, NextFunction } from 'express';
import { TrendingSearch } from './trendingSearch.model';
import { News, NewsStatus } from '../news/news.model';
import { Video } from '../media/video.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { getRequestParams } from '../../common/utils/request';

export const getTrendingSearches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit = 10, period } = getRequestParams(req);
    const limitNum = Math.min(parseInt(String(limit), 10) || 10, 50);

    const filter: Record<string, unknown> = {};
    if (period) filter.period = String(period);

    const searches = await TrendingSearch.find(filter)
      .sort({ count: -1, updatedAt: -1 })
      .limit(limitNum);

    return sendSuccess(res, 'Trending searches retrieved successfully', searches);
  } catch (error) {
    next(error);
  }
};

export const getTrendingNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { window = '24h', category, state, district } = getRequestParams(req);

    const now = new Date();
    let hours = 24;

    if (window === '1h') hours = 1;
    else if (window === '6h') hours = 6;
    else if (window === '7d') hours = 168;

    const windowStartDate = new Date(now.getTime() - hours * 60 * 60 * 1000);

    const filter: Record<string, unknown> = {
      status: NewsStatus.PUBLISHED,
      publishedAt: { $lte: now, $gte: windowStartDate },
    };

    if (category) filter.category = category;
    if (state) filter.state = state;
    if (district) filter.district = district;

    // Fetch news documents within trending time window
    let [newsDocs, total] = await Promise.all([
      News.find(filter)
        .sort({ views: -1, publishedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('category', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName avatar'),
      News.countDocuments(filter),
    ]);

    // Fallback: If no news within narrow window (e.g. 1h or 6h), broaden query to recent published news
    if (newsDocs.length === 0) {
      delete filter.publishedAt;
      filter.status = NewsStatus.PUBLISHED;
      filter.publishedAt = { $lte: now };

      [newsDocs, total] = await Promise.all([
        News.find(filter)
          .sort({ views: -1, publishedAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('category', 'name nameHindi slug')
          .populate('author', 'firstName lastName displayName avatar'),
        News.countDocuments(filter),
      ]);
    }

    return sendPaginated(res, 'Trending news retrieved successfully', newsDocs, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getTrendingVideos = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { category } = getRequestParams(req);

    const filter: Record<string, unknown> = {
      status: 'PUBLISHED',
    };

    if (category) filter.category = category;

    const [videos, total] = await Promise.all([
      Video.find(filter)
        .sort({ views: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('media')
        .populate('category', 'name nameHindi slug'),
      Video.countDocuments(filter),
    ]);

    return sendPaginated(res, 'Trending videos retrieved successfully', videos, getMeta(total));
  } catch (error) {
    next(error);
  }
};
