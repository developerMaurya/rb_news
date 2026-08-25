import { Request, Response, NextFunction } from 'express';
import { Horoscope, ZodiacSign, ZODIAC_HINDI_NAMES } from './horoscope.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getHoroscope = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { sign, date, status, search, searchKeyword } = getRequestParams(req);

    const filter: Record<string, unknown> = {};

    if (!req.user) {
      filter.status = 'PUBLISHED';
    } else if (status) {
      filter.status = status;
    }

    if (sign) {
      const upperSign = String(sign).toUpperCase();
      if (Object.values(ZodiacSign).includes(upperSign as ZodiacSign)) {
        filter.zodiacSign = upperSign;
      }
    }

    if (date) {
      const targetDate = new Date(String(date));
      const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ title: searchRegex }, { prediction: searchRegex }];
    }

    const [records, total] = await Promise.all([
      Horoscope.find(filter)
        .sort({ date: -1, zodiacSign: 1 })
        .skip(skip)
        .limit(limit)
        .populate('author', 'firstName lastName displayName avatar'),
      Horoscope.countDocuments(filter),
    ]);

    return sendPaginated(res, 'Horoscope predictions retrieved successfully', records, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getHoroscopeBySign = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { sign, zodiacSign, date } = getRequestParams(req);
    const targetSign = sign || zodiacSign;

    if (!targetSign) throw ApiError.badRequest('Zodiac sign parameter is required');
    const upperSign = String(targetSign).toUpperCase();

    if (!Object.values(ZodiacSign).includes(upperSign as ZodiacSign)) {
      throw ApiError.badRequest(`Invalid zodiac sign: '${targetSign}'. Must be one of: ${Object.values(ZodiacSign).join(', ')}`);
    }

    const dateStr = date ? String(date) : new Date().toISOString().split('T')[0];
    const targetDate = new Date(dateStr);
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const filter: Record<string, unknown> = {
      zodiacSign: upperSign,
      date: { $gte: startOfDay, $lte: endOfDay },
    };

    if (!req.user) filter.status = 'PUBLISHED';

    let record = await Horoscope.findOne(filter).populate('author', 'firstName lastName displayName avatar');

    if (!record && !date) {
      record = await Horoscope.findOne({
        zodiacSign: upperSign,
        ...(req.user ? {} : { status: 'PUBLISHED' }),
      }).sort({ date: -1 });
    }

    if (!record) {
      throw ApiError.notFound(`No horoscope prediction found for zodiac sign ${upperSign}`);
    }

    return sendSuccess(res, 'Horoscope prediction retrieved successfully', record);
  } catch (error) {
    next(error);
  }
};

export const getHoroscopeByDate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { date } = getRequestParams(req);

    if (!date) throw ApiError.badRequest('Date parameter is required');
    const targetDate = new Date(String(date));
    if (isNaN(targetDate.getTime())) throw ApiError.badRequest('Invalid date format');

    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const filter: Record<string, unknown> = {
      date: { $gte: startOfDay, $lte: endOfDay },
    };

    if (!req.user) filter.status = 'PUBLISHED';

    const records = await Horoscope.find(filter).sort({ zodiacSign: 1 });
    return sendSuccess(res, 'Daily horoscopes retrieved successfully', records);
  } catch (error) {
    next(error);
  }
};

export const createHoroscope = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      zodiacSign,
      date,
      title,
      prediction,
      career,
      finance,
      health,
      love,
      family,
      luckyNumber,
      luckyColor,
      rating,
      status,
    } = req.body;

    const userId = req.user?.id;
    const parsedDate = new Date(date);
    const startOfDay = new Date(new Date(parsedDate).setHours(0, 0, 0, 0));
    const endOfDay = new Date(new Date(parsedDate).setHours(23, 59, 59, 999));

    const existing = await Horoscope.findOne({
      zodiacSign,
      date: { $gte: startOfDay, $lte: endOfDay },
    });

    if (existing) {
      throw ApiError.badRequest(`A horoscope record for '${zodiacSign}' already exists for ${parsedDate.toISOString().split('T')[0]}`);
    }

    const signHindi = ZODIAC_HINDI_NAMES[zodiacSign as ZodiacSign] || undefined;
    const horoscopeStatus = status || 'DRAFT';

    const record = await Horoscope.create({
      zodiacSign,
      signHindi,
      date: startOfDay,
      title,
      prediction,
      career,
      finance,
      health,
      love,
      family,
      luckyNumber,
      luckyColor,
      rating,
      status: horoscopeStatus,
      author: userId,
      publishedAt: horoscopeStatus === 'PUBLISHED' ? new Date() : undefined,
    });

    await logAudit({
      actorUserId: userId,
      action: 'HOROSCOPE_CREATE',
      resource: 'Horoscope',
      resourceId: record._id.toString(),
      req,
      details: { zodiacSign, date: startOfDay, status: record.status },
    });

    return sendSuccess(res, 'Horoscope prediction created successfully', record, 201);
  } catch (error) {
    next(error);
  }
};

export const updateHoroscope = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      id,
      zodiacSign,
      date,
      title,
      prediction,
      career,
      finance,
      health,
      love,
      family,
      luckyNumber,
      luckyColor,
      rating,
      status,
    } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid horoscope ID format');

    const record = await Horoscope.findById(id);
    if (!record) throw ApiError.notFound('Horoscope record not found');

    if (zodiacSign !== undefined) {
      record.zodiacSign = zodiacSign;
      record.signHindi = ZODIAC_HINDI_NAMES[zodiacSign as ZodiacSign] || undefined;
    }

    if (date !== undefined) {
      const parsedDate = new Date(date);
      record.date = new Date(parsedDate.setHours(0, 0, 0, 0));
    }

    if (title !== undefined) record.title = title;
    if (prediction !== undefined) record.prediction = prediction;
    if (career !== undefined) record.career = career;
    if (finance !== undefined) record.finance = finance;
    if (health !== undefined) record.health = health;
    if (love !== undefined) record.love = love;
    if (family !== undefined) record.family = family;
    if (luckyNumber !== undefined) record.luckyNumber = luckyNumber;
    if (luckyColor !== undefined) record.luckyColor = luckyColor;
    if (rating !== undefined) record.rating = rating;

    if (status !== undefined) {
      if (status === 'PUBLISHED' && record.status !== 'PUBLISHED') {
        record.publishedAt = new Date();
      }
      record.status = status;
    }

    await record.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'HOROSCOPE_UPDATE',
      resource: 'Horoscope',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Horoscope prediction updated successfully', record);
  } catch (error) {
    next(error);
  }
};

export const updateHoroscopeStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, status } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid horoscope ID format');
    if (!status || !['DRAFT', 'PUBLISHED'].includes(status)) {
      throw ApiError.badRequest('Invalid status value. Must be DRAFT or PUBLISHED.');
    }

    const record = await Horoscope.findById(id);
    if (!record) throw ApiError.notFound('Horoscope record not found');

    if (status === 'PUBLISHED' && record.status !== 'PUBLISHED') {
      record.publishedAt = new Date();
    }
    record.status = status;
    await record.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'HOROSCOPE_STATUS_CHANGE',
      resource: 'Horoscope',
      resourceId: id,
      req,
      details: { status },
    });

    return sendSuccess(res, `Horoscope status updated to ${status}`, record);
  } catch (error) {
    next(error);
  }
};

export const deleteHoroscope = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid horoscope ID format');

    await Horoscope.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'HOROSCOPE_DELETE',
      resource: 'Horoscope',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Horoscope prediction deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
