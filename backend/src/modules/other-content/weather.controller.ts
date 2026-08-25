import { Request, Response, NextFunction } from 'express';
import { Weather } from './weather.model';
import { District } from '../locations/district.model';
import { WeatherService } from '../../common/services/weather.service';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';
import { slugifyString } from '../../common/utils/slug';

export const getWeather = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { location, city, state, district } = getRequestParams(req);

    const targetLoc = location || city;
    if (targetLoc) {
      const result = await WeatherService.getWeatherForLocation(String(targetLoc));
      return sendSuccess(res, 'Weather information retrieved', result);
    }

    const filter: Record<string, unknown> = {};
    if (state && isValidObjectId(String(state))) filter.state = state;
    if (district && isValidObjectId(String(district))) filter.district = district;

    const [records, total] = await Promise.all([
      Weather.find(filter)
        .sort({ forecastDate: -1 })
        .skip(skip)
        .limit(limit)
        .populate('state', 'name code')
        .populate('district', 'name code'),
      Weather.countDocuments(filter),
    ]);

    return sendPaginated(res, 'Weather data retrieved successfully', records, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getWeatherByLocation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { locationId, location, city } = getRequestParams(req);
    const targetLoc = locationId || location || city;

    if (!targetLoc || String(targetLoc).trim().length === 0) {
      throw ApiError.badRequest('Location identifier is required');
    }

    const result = await WeatherService.getWeatherForLocation(String(targetLoc));
    return sendSuccess(res, 'Weather information retrieved', result);
  } catch (error) {
    next(error);
  }
};

export const getWeatherByDistrict = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { districtId, district, districtName, name, city, location } = getRequestParams(req);
    const target = districtId || district || districtName || name || city || location || 'Lucknow';

    let districtDoc: any = null;
    let locationName = String(target).trim();
    let distIdStr: string | undefined = undefined;
    let stateIdStr: string | undefined = undefined;

    if (isValidObjectId(locationName)) {
      districtDoc = await District.findById(locationName);
    } else {
      districtDoc = await District.findOne({
        $or: [
          { slug: slugifyString(locationName) },
          { name: new RegExp(`^${locationName}$`, 'i') },
          { nameHindi: locationName },
        ],
      });
    }

    if (districtDoc) {
      locationName = districtDoc.name;
      distIdStr = districtDoc._id.toString();
      stateIdStr = districtDoc.state ? districtDoc.state.toString() : undefined;
    }

    const result = await WeatherService.getWeatherForLocation(
      locationName,
      distIdStr,
      stateIdStr,
    );

    return sendSuccess(res, 'District weather information retrieved', result);
  } catch (error) {
    next(error);
  }
};

export const getWeatherByState = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { stateId, state } = getRequestParams(req);
    const targetState = stateId || state;

    if (!isValidObjectId(targetState)) throw ApiError.badRequest('Invalid state ID format');

    const records = await Weather.find({ state: targetState }).sort({ forecastDate: -1 });
    return sendSuccess(res, 'State weather records retrieved', records);
  } catch (error) {
    next(error);
  }
};

export const refreshWeather = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { location } = req.body;
    if (!location || typeof location !== 'string') {
      throw ApiError.badRequest('Location string is required for weather refresh');
    }

    const result = await WeatherService.getWeatherForLocation(location);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'WEATHER_REFRESH_MANUAL',
      resource: 'Weather',
      resourceId: location,
      req,
      details: { location, provider: result.data.provider },
    });

    return sendSuccess(res, 'Weather cache refreshed successfully', result);
  } catch (error) {
    next(error);
  }
};
