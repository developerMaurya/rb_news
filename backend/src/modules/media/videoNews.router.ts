import { Router } from 'express';
import {
  getVideoNewsList,
  getVideoNewsById,
  getVideoNewsBySlug,
  createVideoNews,
  updateVideoNews,
  deleteVideoNews,
} from './videoNews.controller';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';

export const videoNewsRouter = Router();

videoNewsRouter.post('/', optionalAuthenticate, getVideoNewsList);
videoNewsRouter.post('/list', optionalAuthenticate, getVideoNewsList);
videoNewsRouter.post('/query', optionalAuthenticate, getVideoNewsList);

videoNewsRouter.post('/by-slug', optionalAuthenticate, getVideoNewsBySlug);
videoNewsRouter.post('/slug', optionalAuthenticate, getVideoNewsBySlug);

videoNewsRouter.post('/details', optionalAuthenticate, getVideoNewsById);
videoNewsRouter.post('/by-id', optionalAuthenticate, getVideoNewsById);

videoNewsRouter.post(
  '/create',
  authenticate,
  requirePermission('news.create'),
  createVideoNews,
);

videoNewsRouter.post(
  '/update',
  authenticate,
  requirePermission('news.update'),
  updateVideoNews,
);

videoNewsRouter.post(
  '/delete',
  authenticate,
  requirePermission('news.delete'),
  deleteVideoNews,
);
