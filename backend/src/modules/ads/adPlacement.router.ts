import { Router } from 'express';
import {
  getPlacements,
  getPlacementById,
  createPlacement,
  updatePlacement,
  updatePlacementStatus,
  deletePlacement,
} from './adPlacement.controller';
import { authenticate, requirePermission } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import { createAdPlacementSchema, updateAdPlacementSchema } from './ad.schema';

export const adPlacementRouter = Router();

adPlacementRouter.post('/', authenticate, requirePermission('ads.view'), getPlacements);
adPlacementRouter.post('/list', authenticate, requirePermission('ads.view'), getPlacements);
adPlacementRouter.post('/query', authenticate, requirePermission('ads.view'), getPlacements);

adPlacementRouter.post('/details', authenticate, requirePermission('ads.view'), getPlacementById);
adPlacementRouter.post('/by-id', authenticate, requirePermission('ads.view'), getPlacementById);

adPlacementRouter.post(
  '/create',
  authenticate,
  requirePermission('ads.manage'),
  validateRequest(createAdPlacementSchema),
  createPlacement,
);
adPlacementRouter.post(
  '/update',
  authenticate,
  requirePermission('ads.manage'),
  validateRequest(updateAdPlacementSchema),
  updatePlacement,
);
adPlacementRouter.post(
  '/status',
  authenticate,
  requirePermission('ads.manage'),
  updatePlacementStatus,
);
adPlacementRouter.post(
  '/delete',
  authenticate,
  requirePermission('ads.manage'),
  deletePlacement,
);
