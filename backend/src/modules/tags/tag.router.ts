import { Router } from 'express';
import {
  getTags,
  getTagById,
  getTagBySlug,
  createTag,
  updateTag,
  updateTagStatus,
  deleteTag,
} from './tag.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import { authenticate, requirePermission } from '../../middleware/auth.middleware';
import {
  createTagSchema,
  updateTagSchema,
  updateTagStatusSchema,
} from './tag.schema';

export const tagRouter = Router();

tagRouter.get('/', getTags);
tagRouter.post('/', getTags);
tagRouter.post('/list', getTags);
tagRouter.post('/query', getTags);

tagRouter.get('/by-slug', getTagBySlug);
tagRouter.post('/by-slug', getTagBySlug);
tagRouter.get('/slug', getTagBySlug);
tagRouter.post('/slug', getTagBySlug);

tagRouter.get('/details', getTagById);
tagRouter.post('/details', getTagById);
tagRouter.get('/by-id', getTagById);
tagRouter.post('/by-id', getTagById);

tagRouter.post(
  '/create',
  authenticate,
  requirePermission('tags.manage'),
  validateRequest(createTagSchema),
  createTag,
);

tagRouter.post(
  '/update',
  authenticate,
  requirePermission('tags.manage'),
  validateRequest(updateTagSchema),
  updateTag,
);

tagRouter.post(
  '/status',
  authenticate,
  requirePermission('tags.manage'),
  validateRequest(updateTagStatusSchema),
  updateTagStatus,
);

tagRouter.post(
  '/delete',
  authenticate,
  requirePermission('tags.manage'),
  deleteTag,
);
