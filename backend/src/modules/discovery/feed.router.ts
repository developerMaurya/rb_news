import { Router } from 'express';
import {
  getLatestNews,
  getFeaturedNews,
  getBreakingNewsFeed,
  getRelatedNews,
  getCategoryNews,
  getStateNews,
  getDistrictNews,
  getTehsilNews,
} from './feed.controller';
import { optionalAuthenticate } from '../../middleware/auth.middleware';

export const feedRouter = Router();

feedRouter.post('/latest', optionalAuthenticate, getLatestNews);
feedRouter.post('/featured', optionalAuthenticate, getFeaturedNews);
feedRouter.post('/breaking', optionalAuthenticate, getBreakingNewsFeed);

feedRouter.post('/related', optionalAuthenticate, getRelatedNews);
feedRouter.post('/category', optionalAuthenticate, getCategoryNews);
feedRouter.post('/state', optionalAuthenticate, getStateNews);
feedRouter.post('/district', optionalAuthenticate, getDistrictNews);
feedRouter.post('/tehsil', optionalAuthenticate, getTehsilNews);
