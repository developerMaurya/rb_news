import { Router } from 'express';
import {
  getJobs,
  getJobById,
  getJobBySlug,
  createJob,
  updateJob,
  updateJobStatus,
  deleteJob,
} from './job.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';
import {
  createJobSchema,
  updateJobSchema,
} from './job.schema';

export const jobRouter = Router();

jobRouter.post('/', optionalAuthenticate, getJobs);
jobRouter.post('/list', optionalAuthenticate, getJobs);
jobRouter.post('/query', optionalAuthenticate, getJobs);

jobRouter.post('/by-slug', optionalAuthenticate, getJobBySlug);
jobRouter.post('/slug', optionalAuthenticate, getJobBySlug);

jobRouter.post('/details', optionalAuthenticate, getJobById);
jobRouter.post('/by-id', optionalAuthenticate, getJobById);

jobRouter.post(
  '/create',
  authenticate,
  requirePermission('news.create'),
  validateRequest(createJobSchema),
  createJob,
);

jobRouter.post(
  '/update',
  authenticate,
  requirePermission('news.update'),
  validateRequest(updateJobSchema),
  updateJob,
);

jobRouter.post(
  '/status',
  authenticate,
  requirePermission('news.publish'),
  updateJobStatus,
);

jobRouter.post(
  '/delete',
  authenticate,
  requirePermission('news.delete'),
  deleteJob,
);
