import { Request, Response, NextFunction } from 'express';
import { BreakingNews, BreakingNewsStatus } from './breakingNews.model';
import { News, NewsStatus } from '../news/news.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { NotificationService } from '../notifications/notification.service';
import { getRequestParams } from '../../common/utils/request';

export const getBreakingNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { status, activeOnly, search, searchKeyword } = getRequestParams(req);

    const filter: Record<string, unknown> = {};
    const now = new Date();

    if (!req.user || activeOnly === 'true' || activeOnly === true) {
      filter.isActive = true;
      filter.status = BreakingNewsStatus.ACTIVE;
      filter.startsAt = { $lte: now };
      filter.expiresAt = { $gt: now };
    } else if (status) {
      filter.status = status;
    }

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ headline: searchRegex }, { shortText: searchRegex }];
    }

    const [docs, total] = await Promise.all([
      BreakingNews.find(filter)
        .sort({ priority: -1, displayOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'news',
          select: 'title titleHindi slug shortDescription status publishedAt',
        }),
      BreakingNews.countDocuments(filter),
    ]);

    const isPublic = !req.user;
    const sanitized = docs.map((doc) => {
      const obj = doc.toObject();
      if (isPublic && obj.news && typeof obj.news === 'object' && 'status' in (obj.news as any) && (obj.news as any).status !== NewsStatus.PUBLISHED) {
        obj.news = undefined;
      }
      return obj;
    });

    return sendPaginated(res, 'Breaking news retrieved successfully', sanitized, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getBreakingNewsById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid breaking news ID format');

    const item = await BreakingNews.findById(id).populate({
      path: 'news',
      select: 'title titleHindi slug shortDescription status publishedAt',
    });

    if (!item) throw ApiError.notFound('Breaking news item not found');

    const now = new Date();
    if (!req.user && (!item.isActive || item.status !== BreakingNewsStatus.ACTIVE || item.expiresAt <= now)) {
      throw ApiError.notFound('Breaking news item not found or expired');
    }

    return sendSuccess(res, 'Breaking news retrieved successfully', item);
  } catch (error) {
    next(error);
  }
};

export const createBreakingNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      headline,
      title,
      shortText,
      description,
      news,
      priority,
      displayOrder,
      startsAt,
      expiresAt,
      status,
      isActive,
      imageUrl,
      place,
      district,
      state,
      category,
      theme,
      linkUrl
    } = req.body;
    const userId = req.user?.id;

    const finalHeadline = headline || title;
    const finalShortText = shortText || description;
    const startDate = startsAt ? new Date(startsAt) : new Date();
    const expiryDate = expiresAt ? new Date(expiresAt) : new Date(Date.now() + 86400000 * 30); // 30 days default

    if (news) {
      if (!isValidObjectId(news)) throw ApiError.badRequest('Invalid news ID format');
      const newsDoc = await News.findById(news);
      if (!newsDoc) throw ApiError.badRequest('Referenced news article does not exist');
    }

    const isExplicitActive = isActive !== undefined ? isActive : status !== BreakingNewsStatus.INACTIVE;
    const finalStatus = status || (isExplicitActive ? BreakingNewsStatus.ACTIVE : BreakingNewsStatus.INACTIVE);

    const breaking = await BreakingNews.create({
      headline: finalHeadline,
      title: finalHeadline,
      shortText: finalShortText,
      description: finalShortText,
      imageUrl,
      place,
      district,
      state,
      category,
      theme,
      linkUrl,
      news: news || undefined,
      priority: priority || 0,
      displayOrder: displayOrder || 0,
      startsAt: startDate,
      expiresAt: expiryDate,
      status: finalStatus,
      isActive: isExplicitActive,
      createdBy: userId,
    });

    if (breaking.isActive && breaking.status === BreakingNewsStatus.ACTIVE) {
      NotificationService.send({
        title: `🚨 ${headline}`,
        body: shortText || headline,
        type: 'BREAKING_NEWS',
        audience: 'ALL_USERS',
        deepLink: {
          route: '/breaking-news',
          resourceType: 'BreakingNews',
          resourceId: breaking._id.toString(),
        },
        createdBy: userId,
      }).catch((err) => console.warn('⚠️ Automated Breaking News notification trigger failed:', err.message));
    }

    await logAudit({
      actorUserId: userId,
      action: 'BREAKING_NEWS_CREATE',
      resource: 'BreakingNews',
      resourceId: breaking._id.toString(),
      req,
      details: { headline, priority, expiresAt: expiryDate },
    });

    return sendSuccess(res, 'Breaking news created successfully', breaking, 201);
  } catch (error) {
    next(error);
  }
};

export const updateBreakingNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      id,
      headline,
      title,
      shortText,
      description,
      imageUrl,
      image,
      place,
      district,
      state,
      category,
      theme,
      linkUrl,
      news,
      priority,
      displayOrder,
      startsAt,
      expiresAt,
      status,
      isActive
    } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid breaking news ID format');

    const breaking = await BreakingNews.findById(id);
    if (!breaking) throw ApiError.notFound('Breaking news item not found');

    const startDate = startsAt ? new Date(startsAt) : breaking.startsAt;
    const expiryDate = expiresAt ? new Date(expiresAt) : breaking.expiresAt;

    if (news !== undefined) {
      if (news && !isValidObjectId(news)) throw ApiError.badRequest('Invalid news ID format');
      if (news) {
        const newsDoc = await News.findById(news);
        if (!newsDoc) throw ApiError.badRequest('Referenced news article does not exist');
      }
      breaking.news = news;
    }

    const finalHeadline = headline || title;
    const finalDescription = description || shortText;

    if (finalHeadline !== undefined) {
      breaking.headline = finalHeadline;
      breaking.title = finalHeadline;
    }
    if (finalDescription !== undefined) {
      breaking.shortText = finalDescription;
      breaking.description = finalDescription;
    }
    if (imageUrl !== undefined || image !== undefined) {
      breaking.imageUrl = imageUrl || image;
      breaking.image = imageUrl || image;
    }
    if (place !== undefined) breaking.place = place;
    if (district !== undefined) breaking.district = district;
    if (state !== undefined) breaking.state = state;
    if (category !== undefined) breaking.category = category;
    if (theme !== undefined) breaking.theme = theme;
    if (linkUrl !== undefined) breaking.linkUrl = linkUrl;
    if (priority !== undefined) breaking.priority = priority;
    if (displayOrder !== undefined) breaking.displayOrder = displayOrder;
    breaking.startsAt = startDate;
    breaking.expiresAt = expiryDate;

    if (status !== undefined) {
      breaking.status = status;
      breaking.isActive = status === BreakingNewsStatus.ACTIVE;
    }

    if (isActive !== undefined) {
      breaking.isActive = isActive;
      if (!isActive) breaking.status = BreakingNewsStatus.INACTIVE;
    }

    breaking.updatedBy = req.user?.id as any;
    await breaking.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'BREAKING_NEWS_UPDATE',
      resource: 'BreakingNews',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Breaking news updated successfully', breaking);
  } catch (error) {
    next(error);
  }
};

export const updateBreakingNewsStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, status, isActive } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid breaking news ID format');

    const breaking = await BreakingNews.findById(id);
    if (!breaking) throw ApiError.notFound('Breaking news item not found');

    if (status !== undefined) breaking.status = status;
    if (isActive !== undefined) breaking.isActive = isActive;

    await breaking.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'BREAKING_NEWS_STATUS_TOGGLE',
      resource: 'BreakingNews',
      resourceId: id,
      req,
      details: { status: breaking.status, isActive: breaking.isActive },
    });

    return sendSuccess(res, 'Breaking news status updated', breaking);
  } catch (error) {
    next(error);
  }
};

export const deleteBreakingNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid breaking news ID format');

    await BreakingNews.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'BREAKING_NEWS_DELETE',
      resource: 'BreakingNews',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Breaking news deleted successfully', {});
  } catch (error) {
    next(error);
  }
};

export const syncBreakingNewsForArticle = async (newsDoc: any) => {
  try {
    if (!newsDoc) return;
    const catStr = String(newsDoc.category || '').toLowerCase();
    const isCatBreaking = catStr.includes('breaking') || catStr === 'special_breaking' || catStr.includes('ब्रेकिंग');

    if (newsDoc.isBreaking || isCatBreaking) {
      const existing = await BreakingNews.findOne({ news: newsDoc._id });
      const img = newsDoc.imageUrl || newsDoc.featuredImage || newsDoc.image || '';
      const placeName = typeof newsDoc.place === 'object' ? newsDoc.place?.nameHindi || newsDoc.place?.name : newsDoc.place || newsDoc.district || newsDoc.state || 'उत्तर प्रदेश';

      if (!existing) {
        await BreakingNews.create({
          headline: newsDoc.title,
          title: newsDoc.title,
          shortText: newsDoc.shortDescription || newsDoc.title,
          description: newsDoc.shortDescription || newsDoc.title,
          news: newsDoc._id,
          imageUrl: img,
          place: placeName,
          category: 'ब्रेकिंग न्यूज़',
          startsAt: new Date(),
          expiresAt: new Date(Date.now() + 86400000 * 30),
          status: BreakingNewsStatus.ACTIVE,
          isActive: true,
        });
      } else {
        existing.headline = newsDoc.title;
        existing.title = newsDoc.title;
        existing.shortText = newsDoc.shortDescription || newsDoc.title;
        if (img) existing.imageUrl = img;
        if (placeName) existing.place = placeName;
        existing.isActive = true;
        existing.status = BreakingNewsStatus.ACTIVE;
        await existing.save();
      }
    }
  } catch (err: any) {
    console.warn('⚠️ syncBreakingNewsForArticle warning:', err?.message || err);
  }
};
