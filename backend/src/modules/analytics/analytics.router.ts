import { Router } from 'express';
import {
  recordEvent,
  getNewsPerformance,
  getVideoPerformance,
  getGalleryPerformance,
  getJobPerformance,
  getSchemePerformance,
  getAuthorPerformance,
} from './analytics.controller';
import { authenticate, requirePermission } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import { recordAnalyticsEventSchema } from './analytics.schema';

export const analyticsRouter = Router();

analyticsRouter.post(
  '/events',
  validateRequest(recordAnalyticsEventSchema),
  recordEvent,
);

analyticsRouter.post('/news', authenticate, requirePermission('analytics.view'), getNewsPerformance);
analyticsRouter.post('/videos', authenticate, requirePermission('analytics.view'), getVideoPerformance);
analyticsRouter.post('/galleries', authenticate, requirePermission('analytics.view'), getGalleryPerformance);
analyticsRouter.post('/jobs', authenticate, requirePermission('analytics.view'), getJobPerformance);
analyticsRouter.post('/schemes', authenticate, requirePermission('analytics.view'), getSchemePerformance);
analyticsRouter.post('/authors', authenticate, requirePermission('analytics.view'), getAuthorPerformance);
