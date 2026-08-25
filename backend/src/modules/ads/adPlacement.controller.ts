import { Request, Response, NextFunction } from 'express';
import { AdPlacement } from './adPlacement.model';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getAdPlacements = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const placements = await AdPlacement.find().sort({ name: 1 });
    return sendSuccess(res, 'Ad placements retrieved successfully', placements);
  } catch (error) {
    next(error);
  }
};
export const getPlacements = getAdPlacements;

export const getAdPlacementById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid placement ID format');

    const placement = await AdPlacement.findById(id);
    if (!placement) throw ApiError.notFound('Ad placement not found');

    return sendSuccess(res, 'Ad placement retrieved successfully', placement);
  } catch (error) {
    next(error);
  }
};
export const getPlacementById = getAdPlacementById;

export const createAdPlacement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { key, name, description, allowedTypes, maxAds, enabled } = req.body;
    const formattedKey = key.toUpperCase().trim();

    const existing = await AdPlacement.findOne({ key: formattedKey });
    if (existing) throw ApiError.badRequest(`Ad placement key '${formattedKey}' already exists`);

    const placement = await AdPlacement.create({
      key: formattedKey,
      name,
      description,
      allowedTypes: allowedTypes || ['BANNER'],
      maxAds: maxAds || 1,
      enabled: enabled !== undefined ? enabled : true,
    });

    await logAudit({
      actorUserId: req.user?.id,
      action: 'AD_PLACEMENT_CREATE',
      resource: 'AdPlacement',
      resourceId: placement._id.toString(),
      req,
      details: { key: formattedKey, name },
    });

    return sendSuccess(res, 'Ad placement created successfully', placement, 201);
  } catch (error) {
    next(error);
  }
};
export const createPlacement = createAdPlacement;

export const updateAdPlacement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, key, name, description, allowedTypes, maxAds, enabled } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid placement ID format');

    const placement = await AdPlacement.findById(id);
    if (!placement) throw ApiError.notFound('Ad placement not found');

    if (key && key.toUpperCase().trim() !== placement.key) {
      const formattedKey = key.toUpperCase().trim();
      const existing = await AdPlacement.findOne({ key: formattedKey, _id: { $ne: id } });
      if (existing) throw ApiError.badRequest(`Ad placement key '${formattedKey}' already exists`);
      placement.key = formattedKey;
    }

    if (name !== undefined) placement.name = name;
    if (description !== undefined) placement.description = description;
    if (allowedTypes !== undefined) placement.allowedTypes = allowedTypes;
    if (maxAds !== undefined) placement.maxAds = maxAds;
    if (enabled !== undefined) placement.enabled = enabled;

    await placement.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'AD_PLACEMENT_UPDATE',
      resource: 'AdPlacement',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Ad placement updated successfully', placement);
  } catch (error) {
    next(error);
  }
};
export const updatePlacement = updateAdPlacement;

export const updatePlacementStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, enabled } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid placement ID format');

    const placement = await AdPlacement.findById(id);
    if (!placement) throw ApiError.notFound('Ad placement not found');

    if (enabled !== undefined) placement.enabled = enabled;
    await placement.save();

    return sendSuccess(res, 'Ad placement status updated', placement);
  } catch (error) {
    next(error);
  }
};

export const deleteAdPlacement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid placement ID format');

    await AdPlacement.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'AD_PLACEMENT_DELETE',
      resource: 'AdPlacement',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Ad placement deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
export const deletePlacement = deleteAdPlacement;
