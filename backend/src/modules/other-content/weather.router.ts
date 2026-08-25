import { Router } from 'express';
import {
  getWeather,
  getWeatherByLocation,
  getWeatherByDistrict,
  getWeatherByState,
  refreshWeather,
} from './weather.controller';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';

export const weatherRouter = Router();

weatherRouter.post('/', optionalAuthenticate, getWeather);
weatherRouter.post('/list', optionalAuthenticate, getWeather);
weatherRouter.post('/query', optionalAuthenticate, getWeather);

weatherRouter.post('/district', optionalAuthenticate, getWeatherByDistrict);
weatherRouter.post('/state', optionalAuthenticate, getWeatherByState);
weatherRouter.post('/location', optionalAuthenticate, getWeatherByLocation);
weatherRouter.post('/by-location', optionalAuthenticate, getWeatherByLocation);

weatherRouter.post(
  '/refresh',
  authenticate,
  requirePermission('system.manage'),
  refreshWeather,
);
