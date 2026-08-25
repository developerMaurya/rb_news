import { Router } from 'express';
import {
  getBreakingNews,
  getBreakingNewsById,
  createBreakingNews,
  updateBreakingNews,
  updateBreakingNewsStatus,
  deleteBreakingNews,
} from './breakingNews.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';
import {
  createBreakingNewsSchema,
  updateBreakingNewsSchema,
} from './breakingNews.schema';

export const breakingNewsRouter = Router();

breakingNewsRouter.post('/', optionalAuthenticate, getBreakingNews);
breakingNewsRouter.post('/list', optionalAuthenticate, getBreakingNews);
breakingNewsRouter.post('/query', optionalAuthenticate, getBreakingNews);

breakingNewsRouter.post('/details', optionalAuthenticate, getBreakingNewsById);
breakingNewsRouter.post('/by-id', optionalAuthenticate, getBreakingNewsById);

breakingNewsRouter.post(
  '/create',
  authenticate,
  requirePermission('news.create'),
  validateRequest(createBreakingNewsSchema),
  createBreakingNews,
);

breakingNewsRouter.post(
  '/update',
  authenticate,
  requirePermission('news.update'),
  validateRequest(updateBreakingNewsSchema),
  updateBreakingNews,
);

breakingNewsRouter.post(
  '/status',
  authenticate,
  requirePermission('news.update'),
  updateBreakingNewsStatus,
);

breakingNewsRouter.post(
  '/delete',
  authenticate,
  requirePermission('news.delete'),
  deleteBreakingNews,
);
