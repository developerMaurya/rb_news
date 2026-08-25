import { Request, Response, NextFunction } from 'express';
import { MausamService } from './mausam.service';
import { sendSuccess } from '../../common/utils/response';

/**
 * Public Mausam, Air Quality, Water, Panchangam, Festivals, Time, Crypto & Currency API Controller
 */
export const getPublicMausam = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const params = {
      city: req.body.city || req.query.city,
      location: req.body.location || req.query.location,
      district: req.body.district || req.query.district,
      state: req.body.state || req.query.state,
      lat: req.body.lat || req.query.lat,
      lng: req.body.lng || req.query.lng,
      lon: req.body.lon || req.query.lon,
      month: req.body.month || req.query.month,
      date: req.body.date || req.query.date,
      national_holiday: req.body.national_holiday || req.query.national_holiday,
      religion: req.body.religion || req.query.religion,
      holiday_type: req.body.holiday_type || req.query.holiday_type,
      cryptoCoins: req.body.cryptoCoins || req.query.cryptoCoins,
      currencyBase: req.body.currencyBase || req.query.currencyBase,
    };

    const data = await MausamService.getMausamForecast(params);

    return sendSuccess(res, 'Mausam, Air Quality, Water, Panchangam, Festivals, Crypto & Currency data fetched successfully', data);
  } catch (error) {
    next(error);
  }
};
