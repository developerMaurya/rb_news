import { Request, Response, NextFunction } from 'express';
import { Gallery } from './gallery.model';
import { GalleryItem } from './galleryItem.model';
import { Media, MediaStatus } from './media.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { generateUniqueSlug, slugifyString } from '../../common/utils/slug';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getGalleries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { category, state, district, status, search, searchKeyword } = getRequestParams(req);

    const filter: Record<string, unknown> = {};

    if (!req.user) {
      filter.status = 'PUBLISHED';
    } else if (status) {
      filter.status = status;
    }

    if (category && isValidObjectId(String(category))) filter.category = category;
    if (state && isValidObjectId(String(state))) filter.state = state;
    if (district && isValidObjectId(String(district))) filter.district = district;

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    const [docs, total] = await Promise.all([
      Gallery.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('coverMedia')
        .populate('category', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName avatar'),
      Gallery.countDocuments(filter),
    ]);

    return sendPaginated(res, 'Galleries retrieved successfully', docs, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getGalleryById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery ID format');

    const gallery = await Gallery.findById(id)
      .populate('coverMedia')
      .populate('category', 'name nameHindi slug')
      .populate('author', 'firstName lastName displayName avatar');

    if (!gallery) throw ApiError.notFound('Gallery not found');

    if (!req.user && gallery.status !== 'PUBLISHED') {
      throw ApiError.notFound('Gallery not found');
    }

    const items = await GalleryItem.find({ gallery: id }).sort({ order: 1 }).populate('media');

    return sendSuccess(res, 'Gallery retrieved successfully', {
      gallery,
      items,
    });
  } catch (error) {
    next(error);
  }
};

export const getGalleryBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);

    if (!slug) throw ApiError.badRequest('Gallery slug is required');
    const cleanSlug = slugifyString(String(slug));

    const gallery = await Gallery.findOne({ slug: cleanSlug })
      .populate('coverMedia')
      .populate('category', 'name nameHindi slug')
      .populate('author', 'firstName lastName displayName avatar');

    if (!gallery) throw ApiError.notFound('Gallery not found');

    if (!req.user && gallery.status !== 'PUBLISHED') {
      throw ApiError.notFound('Gallery not found');
    }

    const items = await GalleryItem.find({ gallery: gallery._id }).sort({ order: 1 }).populate('media');

    return sendSuccess(res, 'Gallery retrieved successfully', {
      gallery,
      items,
    });
  } catch (error) {
    next(error);
  }
};

export const createGallery = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, coverMedia, category, state, district, tehsil, status, items } = req.body;
    const authorId = req.user?.id;

    if (coverMedia) {
      if (!isValidObjectId(coverMedia)) throw ApiError.badRequest('Invalid coverMedia ID');
      const mediaDoc = await Media.findById(coverMedia);
      if (!mediaDoc || mediaDoc.status === MediaStatus.DELETED) {
        throw ApiError.badRequest('Referenced cover media does not exist or has been deleted');
      }
    }

    if (category && !isValidObjectId(category)) throw ApiError.badRequest('Invalid category ID');

    const slug = await generateUniqueSlug(Gallery, title);
    const galleryStatus = status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT';

    const gallery = await Gallery.create({
      title,
      slug,
      description,
      coverMedia,
      category,
      state,
      district,
      tehsil,
      status: galleryStatus,
      publishedAt: galleryStatus === 'PUBLISHED' ? new Date() : undefined,
      author: authorId,
    });

    if (items && Array.isArray(items)) {
      let orderCounter = 0;
      for (const item of items) {
        if (item.media && isValidObjectId(item.media)) {
          const mediaDoc = await Media.findById(item.media);
          if (mediaDoc && mediaDoc.status !== MediaStatus.DELETED) {
            await GalleryItem.create({
              gallery: gallery._id,
              media: item.media,
              caption: item.caption,
              order: item.order !== undefined ? item.order : orderCounter++,
            });
          }
        }
      }
    }

    await logAudit({
      actorUserId: authorId,
      action: 'GALLERY_CREATE',
      resource: 'Gallery',
      resourceId: gallery._id.toString(),
      req,
      details: { title, slug, status: gallery.status },
    });

    return sendSuccess(res, 'Gallery created successfully', gallery, 201);
  } catch (error) {
    next(error);
  }
};

export const updateGallery = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, title, description, coverMedia, category, state, district, tehsil, status } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery ID format');

    const gallery = await Gallery.findById(id);
    if (!gallery) throw ApiError.notFound('Gallery not found');

    if (title && title !== gallery.title) {
      gallery.title = title;
      gallery.slug = await generateUniqueSlug(Gallery, title, id);
    }

    if (coverMedia !== undefined) {
      if (coverMedia && !isValidObjectId(coverMedia)) throw ApiError.badRequest('Invalid coverMedia ID');
      if (coverMedia) {
        const mediaDoc = await Media.findById(coverMedia);
        if (!mediaDoc || mediaDoc.status === MediaStatus.DELETED) {
          throw ApiError.badRequest('Referenced cover media does not exist');
        }
      }
      gallery.coverMedia = coverMedia;
    }

    if (description !== undefined) gallery.description = description;
    if (category !== undefined) gallery.category = category;
    if (state !== undefined) gallery.state = state;
    if (district !== undefined) gallery.district = district;
    if (tehsil !== undefined) gallery.tehsil = tehsil;

    if (status !== undefined) {
      if (status === 'PUBLISHED' && gallery.status !== 'PUBLISHED') {
        gallery.publishedAt = new Date();
      }
      gallery.status = status;
    }

    await gallery.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'GALLERY_UPDATE',
      resource: 'Gallery',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Gallery updated successfully', gallery);
  } catch (error) {
    next(error);
  }
};

export const deleteGallery = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery ID format');

    await GalleryItem.deleteMany({ gallery: id });
    await Gallery.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'GALLERY_DELETE',
      resource: 'Gallery',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Gallery deleted successfully', {});
  } catch (error) {
    next(error);
  }
};

export const addGalleryItem = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, media, caption, order } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery ID');
    if (!isValidObjectId(media)) throw ApiError.badRequest('Invalid media ID');

    const gallery = await Gallery.findById(id);
    if (!gallery) throw ApiError.notFound('Gallery not found');

    const mediaDoc = await Media.findById(media);
    if (!mediaDoc || mediaDoc.status === MediaStatus.DELETED) {
      throw ApiError.badRequest('Media asset not found or has been deleted');
    }

    const maxOrderItem = await GalleryItem.findOne({ gallery: id }).sort({ order: -1 });
    const itemOrder = order !== undefined ? order : maxOrderItem ? maxOrderItem.order + 1 : 0;

    const item = await GalleryItem.create({
      gallery: id,
      media,
      caption,
      order: itemOrder,
    });

    return sendSuccess(res, 'Media item added to gallery successfully', item, 201);
  } catch (error) {
    next(error);
  }
};

export const removeGalleryItem = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, itemId } = getRequestParams(req);
    if (!isValidObjectId(id) || !isValidObjectId(itemId)) throw ApiError.badRequest('Invalid ID format');

    await GalleryItem.findOneAndDelete({ _id: itemId, gallery: id });
    return sendSuccess(res, 'Gallery item removed successfully', {});
  } catch (error) {
    next(error);
  }
};

export const reorderGalleryItems = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, items } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery ID');
    if (!Array.isArray(items)) throw ApiError.badRequest('items must be an array of { itemId, order }');

    for (const entry of items) {
      if (isValidObjectId(entry.itemId)) {
        await GalleryItem.updateOne({ _id: entry.itemId, gallery: id }, { order: entry.order });
      }
    }

    const updatedItems = await GalleryItem.find({ gallery: id }).sort({ order: 1 }).populate('media');
    return sendSuccess(res, 'Gallery items reordered successfully', updatedItems);
  } catch (error) {
    next(error);
  }
};
