import { Router } from 'express';
import {
  getCategories,
  getCategoryById,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
} from './category.controller';
import { getCategoryNews } from '../discovery/feed.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';
import {
  createCategorySchema,
  updateCategorySchema,
  updateCategoryStatusSchema,
} from './category.schema';

export const categoryRouter = Router();

categoryRouter.get('/', getCategories);
categoryRouter.post('/', getCategories);
categoryRouter.post('/list', getCategories);
categoryRouter.post('/query', getCategories);

categoryRouter.get('/by-slug', getCategoryBySlug);
categoryRouter.post('/by-slug', getCategoryBySlug);
categoryRouter.get('/by-slug/:slug', getCategoryBySlug);
categoryRouter.post('/by-slug/:slug', getCategoryBySlug);
categoryRouter.get('/slug/:slug', getCategoryBySlug);
categoryRouter.post('/slug/:slug', getCategoryBySlug);

categoryRouter.get('/details', getCategoryById);
categoryRouter.post('/details', getCategoryById);
categoryRouter.get('/by-id', getCategoryById);
categoryRouter.post('/by-id', getCategoryById);

categoryRouter.post(
  '/create',
  authenticate,
  createCategory,
);

categoryRouter.post(
  '/update',
  authenticate,
  updateCategory,
);

categoryRouter.put(
  '/:id',
  authenticate,
  updateCategory,
);

categoryRouter.post(
  '/status',
  authenticate,
  updateCategoryStatus,
);

categoryRouter.post(
  '/delete',
  authenticate,
  deleteCategory,
);

categoryRouter.delete(
  '/:id',
  authenticate,
  deleteCategory,
);

// Sub-routes for Category Feed and Details
categoryRouter.get('/:slug/news', optionalAuthenticate, getCategoryNews);
categoryRouter.post('/:slug/news', optionalAuthenticate, getCategoryNews);

categoryRouter.get('/:slug', getCategoryBySlug);
