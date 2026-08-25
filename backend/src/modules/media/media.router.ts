import { Router } from 'express';
import {
  requestImageUploadUrl,
  requestVideoUploadUrl,
  uploadDirectFile,
  getMedia,
  getMediaById,
  deleteMedia,
} from './media.controller';
import { authenticate, requirePermission } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import { requestImageUploadUrlSchema, requestVideoUploadUrlSchema } from './media.schema';

export const mediaRouter = Router();

mediaRouter.use(authenticate);

mediaRouter.post('/upload', requirePermission('media.create'), uploadDirectFile);
mediaRouter.post('/direct-upload', requirePermission('media.create'), uploadDirectFile);

mediaRouter.post(
  '/upload-url',
  requirePermission('media.create'),
  validateRequest(requestImageUploadUrlSchema),
  requestImageUploadUrl,
);

mediaRouter.post(
  '/upload-url/video',
  requirePermission('media.create'),
  validateRequest(requestVideoUploadUrlSchema),
  requestVideoUploadUrl,
);

mediaRouter.post('/', requirePermission('media.view'), getMedia);
mediaRouter.post('/list', requirePermission('media.view'), getMedia);
mediaRouter.post('/query', requirePermission('media.view'), getMedia);

mediaRouter.post('/details', requirePermission('media.view'), getMediaById);
mediaRouter.post('/by-id', requirePermission('media.view'), getMediaById);

mediaRouter.post('/delete', requirePermission('media.delete'), deleteMedia);
