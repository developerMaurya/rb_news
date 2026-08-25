import { Router } from 'express';
import {
  getTrendingSearches,
  getTrendingNews,
  getTrendingVideos,
} from './trending.controller';
import { optionalAuthenticate } from '../../middleware/auth.middleware';

export const trendingRouter = Router();

trendingRouter.post('/searches', optionalAuthenticate, getTrendingSearches);
trendingRouter.post('/news', optionalAuthenticate, getTrendingNews);
trendingRouter.post('/videos', optionalAuthenticate, getTrendingVideos);
