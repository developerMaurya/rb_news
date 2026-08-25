import { Request } from 'express';

/**
 * Extracts and merges parameters from req.body, req.params, and req.query.
 * Priority: req.body > req.params > req.query
 * Ignores empty strings, null, undefined, 'null', 'undefined'.
 */
export const getRequestParams = (req: Request | Record<string, any>): Record<string, any> => {
  const body = req?.body && typeof req.body === 'object' ? req.body : {};
  const params = req?.params && typeof req.params === 'object' ? req.params : {};
  const query = req?.query && typeof req.query === 'object' ? req.query : {};

  // Merge sources: query lowest, then params, then body highest
  const merged: Record<string, any> = { ...query, ...params, ...body };
  const cleaned: Record<string, any> = {};

  for (const [key, val] of Object.entries(merged)) {
    if (
      val === undefined ||
      val === null ||
      val === '' ||
      val === 'null' ||
      val === 'undefined' ||
      (Array.isArray(val) && val.length === 0)
    ) {
      continue;
    }

    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed === '' || trimmed === 'null' || trimmed === 'undefined') {
        continue;
      }
      cleaned[key] = trimmed;
    } else {
      cleaned[key] = val;
    }
  }

  // Alias entity IDs to `id` if `id` is not present
  if (!cleaned.id) {
    cleaned.id =
      cleaned.userId ||
      cleaned.categoryId ||
      cleaned.tagId ||
      cleaned.videoId ||
      cleaned.galleryId ||
      cleaned.liveBlogId ||
      cleaned.epaperId ||
      cleaned.breakingNewsId ||
      cleaned.schemeId ||
      cleaned.jobId ||
      cleaned.horoscopeId ||
      cleaned.adId ||
      cleaned.placementId ||
      cleaned.deviceId ||
      cleaned.notificationId ||
      cleaned.locationId ||
      cleaned.stateId ||
      cleaned.districtId ||
      cleaned.tehsilId;
  }

  // Alias search & searchKeyword & q
  if (!cleaned.search) {
    if (cleaned.searchKeyword) cleaned.search = cleaned.searchKeyword;
    else if (cleaned.q) cleaned.search = cleaned.q;
  }
  if (!cleaned.searchKeyword && cleaned.search) {
    cleaned.searchKeyword = cleaned.search;
  }

  return cleaned;
};
