import { Router } from 'express';
import {
  getGalleries,
  getGalleryById,
  getGalleryBySlug,
  createGallery,
  updateGallery,
  deleteGallery,
  addGalleryItem,
  removeGalleryItem,
  reorderGalleryItems,
} from './gallery.controller';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';

export const galleryRouter = Router();

galleryRouter.post('/', optionalAuthenticate, getGalleries);
galleryRouter.post('/list', optionalAuthenticate, getGalleries);
galleryRouter.post('/query', optionalAuthenticate, getGalleries);

galleryRouter.post('/by-slug', optionalAuthenticate, getGalleryBySlug);
galleryRouter.post('/slug', optionalAuthenticate, getGalleryBySlug);

galleryRouter.post('/details', optionalAuthenticate, getGalleryById);
galleryRouter.post('/by-id', optionalAuthenticate, getGalleryById);

galleryRouter.post(
  '/create',
  authenticate,
  requirePermission('news.create'),
  createGallery,
);

galleryRouter.post(
  '/update',
  authenticate,
  requirePermission('news.update'),
  updateGallery,
);

galleryRouter.post(
  '/delete',
  authenticate,
  requirePermission('news.delete'),
  deleteGallery,
);

galleryRouter.post(
  '/items/add',
  authenticate,
  requirePermission('news.update'),
  addGalleryItem,
);

galleryRouter.post(
  '/items/reorder',
  authenticate,
  requirePermission('news.update'),
  reorderGalleryItems,
);

galleryRouter.post(
  '/items/remove',
  authenticate,
  requirePermission('news.update'),
  removeGalleryItem,
);
