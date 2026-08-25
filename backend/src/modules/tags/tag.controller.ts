import { Request, Response, NextFunction } from 'express';
import { Tag } from './tag.model';
import { ApiError } from '../../common/errors/apiError';
import { sendSuccess } from '../../common/utils/response';
import { slugifyString, generateUniqueSlug } from '../../common/utils/slug';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getTags = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { search, searchKeyword, activeOnly, isActive } = getRequestParams(req);

    const filter: Record<string, unknown> = {};

    if (activeOnly !== 'false' && activeOnly !== false && !req.user) {
      filter.isActive = true;
    } else if (isActive !== undefined) {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ name: searchRegex }, { nameHindi: searchRegex }, { slug: searchRegex }];
    }

    const tags = await Tag.find(filter).sort({ usageCount: -1, name: 1 });
    return sendSuccess(res, 'Tags retrieved successfully', tags);
  } catch (error) {
    next(error);
  }
};

export const getTagById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid tag ID format');
    }

    const tag = await Tag.findById(id);
    if (!tag) {
      throw ApiError.notFound('Tag not found');
    }

    return sendSuccess(res, 'Tag retrieved successfully', tag);
  } catch (error) {
    next(error);
  }
};

export const getTagBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);

    if (!slug) {
      throw ApiError.badRequest('Tag slug is required');
    }

    const tag = await Tag.findOne({ slug: slugifyString(String(slug)) });
    if (!tag) {
      throw ApiError.notFound('Tag not found');
    }

    return sendSuccess(res, 'Tag retrieved successfully', tag);
  } catch (error) {
    next(error);
  }
};

export const createTag = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, nameHindi, description } = req.body;
    const normalizedName = name.trim();
    const slug = await generateUniqueSlug(Tag, normalizedName);

    // Check duplicate by normalized slug
    const existingTag = await Tag.findOne({ slug });
    if (existingTag) {
      return sendSuccess(res, 'Tag already exists', existingTag);
    }

    const tag = await Tag.create({
      name: normalizedName,
      nameHindi,
      slug,
      description,
      isActive: true,
      usageCount: 0,
    });

    await logAudit({
      actorUserId: req.user?.id,
      action: 'TAG_CREATE',
      resource: 'Tag',
      resourceId: tag._id.toString(),
      req,
      details: { name: normalizedName, slug },
    });

    return sendSuccess(res, 'Tag created successfully', tag, 201);
  } catch (error) {
    next(error);
  }
};

export const updateTag = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, name, nameHindi, description, isActive } = getRequestParams(req);
    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid tag ID format');
    }

    const tag = await Tag.findById(id);
    if (!tag) {
      throw ApiError.notFound('Tag not found');
    }

    if (name && name.trim() !== tag.name) {
      const normalizedName = name.trim();
      tag.name = normalizedName;
      tag.slug = await generateUniqueSlug(Tag, normalizedName, id);
    }

    if (nameHindi !== undefined) tag.nameHindi = nameHindi;
    if (description !== undefined) tag.description = description;
    if (isActive !== undefined) tag.isActive = isActive;

    await tag.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'TAG_UPDATE',
      resource: 'Tag',
      resourceId: tag._id.toString(),
      req,
    });

    return sendSuccess(res, 'Tag updated successfully', tag);
  } catch (error) {
    next(error);
  }
};

export const updateTagStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, isActive } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid tag ID format');
    }

    const tag = await Tag.findById(id);
    if (!tag) {
      throw ApiError.notFound('Tag not found');
    }

    tag.isActive = isActive;
    await tag.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'TAG_STATUS_TOGGLE',
      resource: 'Tag',
      resourceId: tag._id.toString(),
      req,
      details: { isActive },
    });

    return sendSuccess(res, `Tag status set to ${isActive ? 'active' : 'inactive'}`, tag);
  } catch (error) {
    next(error);
  }
};

export const deleteTag = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid tag ID format');
    }

    const tag = await Tag.findByIdAndDelete(id);
    if (!tag) {
      throw ApiError.notFound('Tag not found');
    }

    await logAudit({
      actorUserId: req.user?.id,
      action: 'TAG_DELETE',
      resource: 'Tag',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Tag deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
