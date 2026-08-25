import { Router } from 'express';
import {
  getHoroscope,
  getHoroscopeBySign,
  getHoroscopeByDate,
  createHoroscope,
  updateHoroscope,
  updateHoroscopeStatus,
  deleteHoroscope,
} from './horoscope.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';
import {
  createHoroscopeSchema,
  updateHoroscopeSchema,
} from './horoscope.schema';

export const horoscopeRouter = Router();

horoscopeRouter.post('/', optionalAuthenticate, getHoroscope);
horoscopeRouter.post('/list', optionalAuthenticate, getHoroscope);
horoscopeRouter.post('/query', optionalAuthenticate, getHoroscope);

horoscopeRouter.post('/by-date', optionalAuthenticate, getHoroscopeByDate);
horoscopeRouter.post('/date', optionalAuthenticate, getHoroscopeByDate);

horoscopeRouter.post('/by-sign', optionalAuthenticate, getHoroscopeBySign);
horoscopeRouter.post('/sign', optionalAuthenticate, getHoroscopeBySign);

horoscopeRouter.post(
  '/create',
  authenticate,
  requirePermission('news.create'),
  validateRequest(createHoroscopeSchema),
  createHoroscope,
);

horoscopeRouter.post(
  '/update',
  authenticate,
  requirePermission('news.update'),
  validateRequest(updateHoroscopeSchema),
  updateHoroscope,
);

horoscopeRouter.post(
  '/status',
  authenticate,
  requirePermission('news.publish'),
  updateHoroscopeStatus,
);

horoscopeRouter.post(
  '/delete',
  authenticate,
  requirePermission('news.delete'),
  deleteHoroscope,
);
