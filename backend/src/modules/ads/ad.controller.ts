import { Request, Response, NextFunction } from 'express';
import { Ad } from './ad.model';
import { AdPlacement } from './adPlacement.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getAds = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { status, type, placement, search, searchKeyword } = getRequestParams(req);

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (placement && isValidObjectId(String(placement))) filter.placement = placement;

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ name: searchRegex }];
    }

    const [items, total] = await Promise.all([
      Ad.find(filter)
        .sort({ priority: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('placement', 'key name')
        .populate('creativeMedia', 'url deliveryUrl thumbnailUrl mimeType'),
      Ad.countDocuments(filter),
    ]);

    return sendPaginated(res, 'Ads retrieved successfully', items, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getAdById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid ad ID format');

    const item = await Ad.findById(id)
      .populate('placement', 'key name')
      .populate('creativeMedia', 'url deliveryUrl thumbnailUrl mimeType');

    if (!item) throw ApiError.notFound('Ad record not found');

    return sendSuccess(res, 'Ad retrieved successfully', item);
  } catch (error) {
    next(error);
  }
};

export const createAd = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      name,
      type,
      placement,
      creativeMedia,
      targetUrl,
      customCode,
      status,
      startAt,
      endAt,
      priority,
      targeting,
    } = req.body;

    if (!isValidObjectId(placement)) throw ApiError.badRequest('Invalid placement ID format');
    const placementDoc = await AdPlacement.findById(placement);
    if (!placementDoc) throw ApiError.badRequest('Referenced ad placement does not exist');

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);
    if (endDate <= startDate) throw ApiError.badRequest('endAt must be after startAt date/time');

    const ad = await Ad.create({
      name,
      type,
      placement,
      creativeMedia: creativeMedia || undefined,
      targetUrl,
      customCode,
      status: status || 'DRAFT',
      startAt: startDate,
      endAt: endDate,
      priority: priority || 0,
      targeting: targeting || { platform: 'ALL' },
      createdBy: req.user?.id,
    });

    await logAudit({
      actorUserId: req.user?.id,
      action: 'AD_CREATE',
      resource: 'Ad',
      resourceId: ad._id.toString(),
      req,
      details: { name, type, placementKey: placementDoc.key },
    });

    return sendSuccess(res, 'Ad created successfully', ad, 201);
  } catch (error) {
    next(error);
  }
};

export const updateAd = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      id,
      name,
      type,
      placement,
      creativeMedia,
      targetUrl,
      customCode,
      status,
      startAt,
      endAt,
      priority,
      targeting,
    } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid ad ID format');

    const ad = await Ad.findById(id);
    if (!ad) throw ApiError.notFound('Ad record not found');

    if (name !== undefined) ad.name = name;
    if (type !== undefined) ad.type = type;
    if (placement !== undefined) {
      if (!isValidObjectId(placement)) throw ApiError.badRequest('Invalid placement ID format');
      ad.placement = placement;
    }
    if (creativeMedia !== undefined) ad.creativeMedia = creativeMedia || undefined;
    if (targetUrl !== undefined) ad.targetUrl = targetUrl;
    if (customCode !== undefined) ad.customCode = customCode;
    if (status !== undefined) ad.status = status;
    if (startAt !== undefined) ad.startAt = new Date(startAt);
    if (endAt !== undefined) ad.endAt = new Date(endAt);
    if (priority !== undefined) ad.priority = priority;
    if (targeting !== undefined) ad.targeting = { ...ad.targeting, ...targeting };

    if (ad.endAt <= ad.startAt) throw ApiError.badRequest('endAt must be after startAt date/time');

    ad.updatedBy = req.user?.id as any;
    await ad.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'AD_UPDATE',
      resource: 'Ad',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Ad updated successfully', ad);
  } catch (error) {
    next(error);
  }
};

export const updateAdStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, status } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid ad ID format');
    if (!['DRAFT', 'ACTIVE', 'PAUSED', 'EXPIRED'].includes(status)) {
      throw ApiError.badRequest('Invalid status value');
    }

    const ad = await Ad.findById(id);
    if (!ad) throw ApiError.notFound('Ad record not found');

    ad.status = status;
    await ad.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'AD_STATUS_UPDATE',
      resource: 'Ad',
      resourceId: id,
      req,
      details: { status },
    });

    return sendSuccess(res, 'Ad status updated', ad);
  } catch (error) {
    next(error);
  }
};

export const deleteAd = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid ad ID format');

    await Ad.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'AD_DELETE',
      resource: 'Ad',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Ad deleted successfully', {});
  } catch (error) {
    next(error);
  }
};

export const serveAds = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { placement, placementKey, platform = 'ALL', category } = getRequestParams(req);

    const targetPlacement = placement || placementKey;
    if (!targetPlacement) throw ApiError.badRequest('Placement parameter is required');

    let placementDoc;
    if (isValidObjectId(String(targetPlacement))) {
      placementDoc = await AdPlacement.findById(targetPlacement);
    } else {
      placementDoc = await AdPlacement.findOne({ key: String(targetPlacement).toUpperCase() });
    }

    if (!placementDoc || !placementDoc.enabled) {
      return sendSuccess(res, 'Ad placement disabled or not found', []);
    }

    const now = new Date();
    const filter: Record<string, unknown> = {
      placement: placementDoc._id,
      status: 'ACTIVE',
      startAt: { $lte: now },
      endAt: { $gt: now },
      'targeting.platform': { $in: ['ALL', String(platform).toUpperCase()] },
    };

    if (category && isValidObjectId(String(category))) {
      filter['$or'] = [
        { 'targeting.category': { $exists: false } },
        { 'targeting.category': null },
        { 'targeting.category': category },
      ];
    }

    const ads = await Ad.find(filter)
      .sort({ priority: -1, createdAt: -1 })
      .limit(placementDoc.maxAds)
      .populate('creativeMedia', 'url deliveryUrl thumbnailUrl mimeType width height');

    const sanitizedAds = ads.map((ad) => ({
      _id: ad._id,
      name: ad.name,
      type: ad.type,
      creativeMedia: ad.creativeMedia,
      targetUrl: ad.targetUrl,
      customCode: ad.customCode,
      priority: ad.priority,
    }));

    return sendSuccess(res, 'Ads served successfully', sanitizedAds);
  } catch (error) {
    next(error);
  }
};

export const recordImpression = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid ad ID format');

    await Ad.findByIdAndUpdate(id, { $inc: { impressionCount: 1 } });

    return sendSuccess(res, 'Impression recorded', {});
  } catch (error) {
    next(error);
  }
};

export const recordClick = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid ad ID format');

    await Ad.findByIdAndUpdate(id, { $inc: { clickCount: 1 } });

    return sendSuccess(res, 'Click recorded', {});
  } catch (error) {
    next(error);
  }
};
