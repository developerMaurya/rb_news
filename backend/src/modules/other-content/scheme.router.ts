import { Router } from 'express';
import {
  getSchemes,
  getSchemeById,
  getSchemeBySlug,
  createScheme,
  updateScheme,
  updateSchemeStatus,
  deleteScheme,
} from './scheme.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';
import {
  createSchemeSchema,
  updateSchemeSchema,
} from './scheme.schema';

export const schemeRouter = Router();

schemeRouter.post('/', optionalAuthenticate, getSchemes);
schemeRouter.post('/list', optionalAuthenticate, getSchemes);
schemeRouter.post('/query', optionalAuthenticate, getSchemes);

schemeRouter.post('/by-slug', optionalAuthenticate, getSchemeBySlug);
schemeRouter.post('/slug', optionalAuthenticate, getSchemeBySlug);

schemeRouter.post('/details', optionalAuthenticate, getSchemeById);
schemeRouter.post('/by-id', optionalAuthenticate, getSchemeById);

schemeRouter.post(
  '/create',
  authenticate,
  requirePermission('news.create'),
  validateRequest(createSchemeSchema),
  createScheme,
);

schemeRouter.post(
  '/update',
  authenticate,
  requirePermission('news.update'),
  validateRequest(updateSchemeSchema),
  updateScheme,
);

schemeRouter.post(
  '/status',
  authenticate,
  requirePermission('news.publish'),
  updateSchemeStatus,
);

schemeRouter.post(
  '/delete',
  authenticate,
  requirePermission('news.delete'),
  deleteScheme,
);
