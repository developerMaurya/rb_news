import { Request, Response, NextFunction } from 'express';
import { SeoService } from '../../common/services/seo.service';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { getRequestParams } from '../../common/utils/request';

export const getSeoData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, identifier, slug, id } = getRequestParams(req);
    const targetIdentifier = identifier || slug || id;

    if (!type || !targetIdentifier) {
      throw ApiError.badRequest('Both type and identifier parameters are required');
    }

    const data = await SeoService.getSeoData(String(type), String(targetIdentifier));
    return sendSuccess(res, 'SEO metadata and JSON-LD schema retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};
