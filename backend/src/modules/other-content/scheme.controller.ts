import { Request, Response, NextFunction } from 'express';
import { GovernmentScheme, SchemeStatus } from './scheme.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { generateUniqueSlug, slugifyString } from '../../common/utils/slug';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getSchemes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { state, district, category, department, featured, status, search, searchKeyword } = getRequestParams(req);

    const filter: Record<string, unknown> = {};

    if (!req.user) {
      filter.status = SchemeStatus.PUBLISHED;
    } else if (status) {
      filter.status = status;
    }

    if (department) filter.department = new RegExp(String(department), 'i');
    if (featured !== undefined) filter.isFeatured = featured === 'true' || featured === true;

    if (category && isValidObjectId(String(category))) filter.category = category;
    if (state && isValidObjectId(String(state))) filter.state = state;
    if (district && isValidObjectId(String(district))) filter.district = district;

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [
        { title: searchRegex },
        { department: searchRegex },
        { description: searchRegex },
        { benefits: searchRegex },
      ];
    }

    const [schemes, total] = await Promise.all([
      GovernmentScheme.find(filter)
        .sort({ isFeatured: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('category', 'name nameHindi slug')
        .populate('state', 'name code')
        .populate('district', 'name code'),
      GovernmentScheme.countDocuments(filter),
    ]);

    return sendPaginated(res, 'Government schemes retrieved successfully', schemes, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getSchemeById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid scheme ID format');

    const scheme = await GovernmentScheme.findById(id)
      .populate('category', 'name nameHindi slug')
      .populate('state', 'name code')
      .populate('district', 'name code');

    if (!scheme) throw ApiError.notFound('Government scheme not found');

    if (!req.user && scheme.status !== SchemeStatus.PUBLISHED) {
      throw ApiError.notFound('Government scheme not found');
    }

    return sendSuccess(res, 'Government scheme retrieved successfully', scheme);
  } catch (error) {
    next(error);
  }
};

export const getSchemeBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);

    if (!slug) throw ApiError.badRequest('Scheme slug is required');
    const cleanSlug = slugifyString(String(slug));

    const scheme = await GovernmentScheme.findOne({ slug: cleanSlug })
      .populate('category', 'name nameHindi slug')
      .populate('state', 'name code')
      .populate('district', 'name code');

    if (!scheme) throw ApiError.notFound('Government scheme not found');

    if (!req.user && scheme.status !== SchemeStatus.PUBLISHED) {
      throw ApiError.notFound('Government scheme not found');
    }

    return sendSuccess(res, 'Government scheme retrieved successfully', scheme);
  } catch (error) {
    next(error);
  }
};

export const createScheme = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title,
      department,
      description,
      benefits,
      eligibility,
      requiredDocuments,
      applicationProcess,
      applicationUrl,
      officialWebsite,
      helpline,
      startDate,
      endDate,
      state,
      district,
      category,
      status,
      isFeatured,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = req.body;

    const userId = req.user?.id;
    const slug = await generateUniqueSlug(GovernmentScheme, title);

    const schemeStatus = status || SchemeStatus.DRAFT;

    const scheme = await GovernmentScheme.create({
      title,
      slug,
      department,
      description,
      benefits,
      eligibility,
      requiredDocuments,
      applicationProcess,
      applicationUrl: applicationUrl || undefined,
      officialWebsite: officialWebsite || undefined,
      helpline,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      state: state && isValidObjectId(state) ? state : undefined,
      district: district && isValidObjectId(district) ? district : undefined,
      category: category && isValidObjectId(category) ? category : undefined,
      status: schemeStatus,
      isFeatured: !!isFeatured,
      publishedAt: schemeStatus === SchemeStatus.PUBLISHED ? new Date() : undefined,
      createdBy: userId,
      seoTitle,
      seoDescription,
      seoKeywords,
    });

    await logAudit({
      actorUserId: userId,
      action: 'SCHEME_CREATE',
      resource: 'GovernmentScheme',
      resourceId: scheme._id.toString(),
      req,
      details: { title, department, status: scheme.status },
    });

    return sendSuccess(res, 'Government scheme created successfully', scheme, 201);
  } catch (error) {
    next(error);
  }
};

export const updateScheme = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      id,
      title,
      department,
      description,
      benefits,
      eligibility,
      requiredDocuments,
      applicationProcess,
      applicationUrl,
      officialWebsite,
      helpline,
      startDate,
      endDate,
      state,
      district,
      category,
      status,
      isFeatured,
    } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid scheme ID format');

    const scheme = await GovernmentScheme.findById(id);
    if (!scheme) throw ApiError.notFound('Government scheme not found');

    if (title && title !== scheme.title) {
      scheme.title = title;
      scheme.slug = await generateUniqueSlug(GovernmentScheme, title, id);
    }

    if (department !== undefined) scheme.department = department;
    if (description !== undefined) scheme.description = description;
    if (benefits !== undefined) scheme.benefits = benefits;
    if (eligibility !== undefined) scheme.eligibility = eligibility;
    if (requiredDocuments !== undefined) scheme.requiredDocuments = requiredDocuments;
    if (applicationProcess !== undefined) scheme.applicationProcess = applicationProcess;
    if (applicationUrl !== undefined) scheme.applicationUrl = applicationUrl;
    if (officialWebsite !== undefined) scheme.officialWebsite = officialWebsite;
    if (helpline !== undefined) scheme.helpline = helpline;
    if (startDate !== undefined) scheme.startDate = startDate ? new Date(startDate) : undefined;
    if (endDate !== undefined) scheme.endDate = endDate ? new Date(endDate) : undefined;
    if (state !== undefined) scheme.state = state;
    if (district !== undefined) scheme.district = district;
    if (category !== undefined) scheme.category = category;
    if (isFeatured !== undefined) scheme.isFeatured = isFeatured;

    if (status !== undefined) {
      if (status === SchemeStatus.PUBLISHED && scheme.status !== SchemeStatus.PUBLISHED) {
        scheme.publishedAt = new Date();
      }
      scheme.status = status;
    }

    scheme.updatedBy = req.user?.id as any;
    await scheme.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'SCHEME_UPDATE',
      resource: 'GovernmentScheme',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Government scheme updated successfully', scheme);
  } catch (error) {
    next(error);
  }
};

export const updateSchemeStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, status } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid scheme ID format');
    if (!status || !Object.values(SchemeStatus).includes(status)) {
      throw ApiError.badRequest('Invalid scheme status value');
    }

    const scheme = await GovernmentScheme.findById(id);
    if (!scheme) throw ApiError.notFound('Government scheme not found');

    if (status === SchemeStatus.PUBLISHED && scheme.status !== SchemeStatus.PUBLISHED) {
      scheme.publishedAt = new Date();
    }
    scheme.status = status;
    await scheme.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'SCHEME_STATUS_CHANGE',
      resource: 'GovernmentScheme',
      resourceId: id,
      req,
      details: { status },
    });

    return sendSuccess(res, `Government scheme status updated to ${status}`, scheme);
  } catch (error) {
    next(error);
  }
};

export const deleteScheme = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid scheme ID format');

    const scheme = await GovernmentScheme.findById(id);
    if (!scheme) throw ApiError.notFound('Government scheme not found');

    if (scheme.status === SchemeStatus.PUBLISHED) {
      scheme.status = SchemeStatus.ARCHIVED;
      await scheme.save();

      await logAudit({
        actorUserId: req.user?.id,
        action: 'SCHEME_ARCHIVE',
        resource: 'GovernmentScheme',
        resourceId: id,
        req,
      });

      return sendSuccess(res, 'Published scheme converted to ARCHIVED status', scheme);
    }

    await GovernmentScheme.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'SCHEME_DELETE',
      resource: 'GovernmentScheme',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Government scheme deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
