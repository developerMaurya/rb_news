import { Router } from 'express';
import {
  getPublicCategories,
  getPublicStates,
  handlePublicHome,
  getPublicNewsBySlug,
} from './public.controller';
import { getPublicMausam } from '../other-content/mausam.controller';
import { optionalAuthenticate } from '../../middleware/auth.middleware';

export const publicRouter = Router();

// 1. GET & POST /api/v1/public/categories -> Category + SubCategory
publicRouter.get('/categories', optionalAuthenticate, getPublicCategories);
publicRouter.post('/categories', optionalAuthenticate, getPublicCategories);

// 2. GET & POST /api/v1/public/states -> State + District
publicRouter.get('/states', optionalAuthenticate, getPublicStates);
publicRouter.post('/states', optionalAuthenticate, getPublicStates);

// 3. POST & GET /api/v1/public/home -> Unified Home & Filter Engine
publicRouter.post('/home', optionalAuthenticate, handlePublicHome);
publicRouter.get('/home', optionalAuthenticate, handlePublicHome);

// 4. Single News Article Detail Endpoints (by Slug or ID)
publicRouter.get('/news/:slug', optionalAuthenticate, getPublicNewsBySlug);
publicRouter.post('/news-detail', optionalAuthenticate, getPublicNewsBySlug);
publicRouter.post('/news/by-slug', optionalAuthenticate, getPublicNewsBySlug);

// 5. Dedicated Mausam, Air Quality & Water Forecast Public APIs
publicRouter.get('/mausam', optionalAuthenticate, getPublicMausam);
publicRouter.post('/mausam', optionalAuthenticate, getPublicMausam);
publicRouter.get('/weather-forecast', optionalAuthenticate, getPublicMausam);
publicRouter.post('/weather-forecast', optionalAuthenticate, getPublicMausam);
