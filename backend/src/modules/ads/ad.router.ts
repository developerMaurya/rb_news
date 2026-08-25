import { Router } from 'express';
import {
  getAds,
  getAdById,
  createAd,
  updateAd,
  updateAdStatus,
  deleteAd,
  serveAds,
  recordImpression,
  recordClick,
} from './ad.controller';
import { authenticate, requirePermission } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import { createAdSchema, updateAdSchema } from './ad.schema';

export const adRouter = Router();

adRouter.post('/serve', serveAds);
adRouter.post('/impression', recordImpression);
adRouter.post('/click', recordClick);

adRouter.post('/', authenticate, requirePermission('ads.view'), getAds);
adRouter.post('/list', authenticate, requirePermission('ads.view'), getAds);
adRouter.post('/query', authenticate, requirePermission('ads.view'), getAds);

adRouter.post('/details', authenticate, requirePermission('ads.view'), getAdById);
adRouter.post('/by-id', authenticate, requirePermission('ads.view'), getAdById);

adRouter.post(
  '/create',
  authenticate,
  requirePermission('ads.manage'),
  validateRequest(createAdSchema),
  createAd,
);
adRouter.post(
  '/update',
  authenticate,
  requirePermission('ads.manage'),
  validateRequest(updateAdSchema),
  updateAd,
);
adRouter.post(
  '/status',
  authenticate,
  requirePermission('ads.manage'),
  updateAdStatus,
);
adRouter.post('/delete', authenticate, requirePermission('ads.manage'), deleteAd);
