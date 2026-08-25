import { Request, Response, NextFunction } from 'express';
import { Video } from './video.model';
import { Media, MediaType, MediaStatus } from './media.model';
import { Category } from '../categories/category.model';
import { Tag } from '../tags/tag.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { generateUniqueSlug, slugifyString } from '../../common/utils/slug';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getVideoNewsList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { category, tag, state, district, status, featured, breaking, search, searchKeyword } = getRequestParams(req);

    const filter: Record<string, unknown> = {};

    if (!req.user) {
      filter.status = 'PUBLISHED';
    } else if (status) {
      filter.status = status;
    }

    if (category && isValidObjectId(String(category))) filter.category = category;
    if (tag && isValidObjectId(String(tag))) filter.tags = tag;
    if (state && isValidObjectId(String(state))) filter.state = state;
    if (district && isValidObjectId(String(district))) filter.district = district;

    if (featured !== undefined) filter.isFeatured = featured === 'true' || featured === true;
    if (breaking !== undefined) filter.isBreaking = breaking === 'true' || breaking === true;

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    const [docs, total] = await Promise.all([
      Video.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('media')
        .populate('thumbnail')
        .populate('category', 'name nameHindi slug')
        .populate('tags', 'name slug')
        .populate('author', 'firstName lastName displayName avatar'),
      Video.countDocuments(filter),
    ]);

    return sendPaginated(res, 'Video news retrieved successfully', docs, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getVideoNewsById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid video news ID format');

    const video = await Video.findById(id)
      .populate('media')
      .populate('thumbnail')
      .populate('category', 'name nameHindi slug')
      .populate('tags', 'name slug')
      .populate('author', 'firstName lastName displayName avatar');

    if (!video) throw ApiError.notFound('Video news not found');

    if (!req.user && video.status !== 'PUBLISHED') {
      throw ApiError.notFound('Video news not found');
    }

    return sendSuccess(res, 'Video news retrieved successfully', video);
  } catch (error) {
    next(error);
  }
};

export const getVideoNewsBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);

    if (!slug) throw ApiError.badRequest('Video news slug is required');
    const cleanSlug = slugifyString(String(slug));

    const video = await Video.findOne({ slug: cleanSlug })
      .populate('media')
      .populate('thumbnail')
      .populate('category', 'name nameHindi slug')
      .populate('tags', 'name slug')
      .populate('author', 'firstName lastName displayName avatar');

    if (!video) throw ApiError.notFound('Video news not found');

    if (!req.user && video.status !== 'PUBLISHED') {
      throw ApiError.notFound('Video news not found');
    }

    return sendSuccess(res, 'Video news retrieved successfully', video);
  } catch (error) {
    next(error);
  }
};

export const createVideoNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title,
      description,
      media,
      thumbnail,
      category,
      tags,
      state,
      district,
      tehsil,
      status,
      isFeatured,
      isBreaking,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = req.body;

    const authorId = req.user?.id;

    if (!media || !isValidObjectId(media)) throw ApiError.badRequest('Valid media ID (Cloudflare Stream video) is required');

    const mediaDoc = await Media.findById(media);
    if (!mediaDoc || mediaDoc.status === MediaStatus.DELETED) {
      throw ApiError.badRequest('Referenced video media does not exist or has been deleted');
    }
    if (mediaDoc.type !== MediaType.VIDEO) {
      throw ApiError.badRequest('Referenced media item must be of type VIDEO');
    }

    if (thumbnail) {
      if (!isValidObjectId(thumbnail)) throw ApiError.badRequest('Invalid thumbnail ID');
      const thumbDoc = await Media.findById(thumbnail);
      if (!thumbDoc || thumbDoc.status === MediaStatus.DELETED) {
        throw ApiError.badRequest('Referenced thumbnail image does not exist');
      }
    }

    if (category && !isValidObjectId(category)) throw ApiError.badRequest('Invalid category ID');
    if (category) {
      const catDoc = await Category.findById(category);
      if (!catDoc) throw ApiError.badRequest('Category does not exist');
    }

    const slug = await generateUniqueSlug(Video, title);
    const videoStatus = status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT';

    const videoNews = await Video.create({
      title,
      slug,
      description,
      media,
      thumbnail,
      category,
      tags: tags || [],
      state,
      district,
      tehsil,
      author: authorId,
      status: videoStatus,
      publishedAt: videoStatus === 'PUBLISHED' ? new Date() : undefined,
      isFeatured: !!isFeatured,
      isBreaking: !!isBreaking,
      seoTitle,
      seoDescription,
      seoKeywords,
    });

    if (videoStatus === 'PUBLISHED' && tags && tags.length > 0) {
      await Tag.updateMany({ _id: { $in: tags } }, { $inc: { usageCount: 1 } });
    }

    await logAudit({
      actorUserId: authorId,
      action: 'VIDEO_NEWS_CREATE',
      resource: 'Video',
      resourceId: videoNews._id.toString(),
      req,
      details: { title, slug, status: videoNews.status },
    });

    return sendSuccess(res, 'Video news created successfully', videoNews, 201);
  } catch (error) {
    next(error);
  }
};

export const updateVideoNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      id,
      title,
      description,
      media,
      thumbnail,
      category,
      tags,
      state,
      district,
      tehsil,
      status,
      isFeatured,
      isBreaking,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid video news ID format');

    const videoNews = await Video.findById(id);
    if (!videoNews) throw ApiError.notFound('Video news not found');

    if (title && title !== videoNews.title) {
      videoNews.title = title;
      videoNews.slug = await generateUniqueSlug(Video, title, id);
    }

    if (media !== undefined) {
      if (!isValidObjectId(media)) throw ApiError.badRequest('Invalid media ID');
      const mediaDoc = await Media.findById(media);
      if (!mediaDoc || mediaDoc.status === MediaStatus.DELETED || mediaDoc.type !== MediaType.VIDEO) {
        throw ApiError.badRequest('Referenced media asset is invalid, deleted, or not a VIDEO');
      }
      videoNews.media = media;
    }

    if (thumbnail !== undefined) {
      if (thumbnail && !isValidObjectId(thumbnail)) throw ApiError.badRequest('Invalid thumbnail ID');
      videoNews.thumbnail = thumbnail;
    }

    if (description !== undefined) videoNews.description = description;
    if (category !== undefined) videoNews.category = category;
    if (tags !== undefined) videoNews.tags = tags;
    if (state !== undefined) videoNews.state = state;
    if (district !== undefined) videoNews.district = district;
    if (tehsil !== undefined) videoNews.tehsil = tehsil;
    if (isFeatured !== undefined) videoNews.isFeatured = isFeatured;
    if (isBreaking !== undefined) videoNews.isBreaking = isBreaking;
    if (seoTitle !== undefined) videoNews.seoTitle = seoTitle;
    if (seoDescription !== undefined) videoNews.seoDescription = seoDescription;
    if (seoKeywords !== undefined) videoNews.seoKeywords = seoKeywords;

    if (status !== undefined) {
      if (status === 'PUBLISHED' && videoNews.status !== 'PUBLISHED') {
        videoNews.publishedAt = new Date();
      }
      videoNews.status = status;
    }

    await videoNews.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'VIDEO_NEWS_UPDATE',
      resource: 'Video',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Video news updated successfully', videoNews);
  } catch (error) {
    next(error);
  }
};

export const deleteVideoNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid video news ID format');

    await Video.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'VIDEO_NEWS_DELETE',
      resource: 'Video',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Video news deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
