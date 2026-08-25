import { Router } from 'express';
import {
  getLiveBlogs,
  getLiveBlogById,
  getLiveBlogBySlug,
  createLiveBlog,
  updateLiveBlog,
  deleteLiveBlog,
  startLiveBlog,
  endLiveBlog,
  getLiveBlogPosts,
  createLiveBlogPost,
  updateLiveBlogPost,
  deleteLiveBlogPost,
  pinLiveBlogPost,
  unpinLiveBlogPost,
} from './liveBlog.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';
import {
  createLiveBlogSchema,
  updateLiveBlogSchema,
  createLiveBlogPostSchema,
  updateLiveBlogPostSchema,
} from './liveBlog.schema';

export const liveBlogRouter = Router();

liveBlogRouter.post('/', optionalAuthenticate, getLiveBlogs);
liveBlogRouter.post('/list', optionalAuthenticate, getLiveBlogs);
liveBlogRouter.post('/query', optionalAuthenticate, getLiveBlogs);

liveBlogRouter.post('/by-slug', optionalAuthenticate, getLiveBlogBySlug);
liveBlogRouter.post('/slug', optionalAuthenticate, getLiveBlogBySlug);

liveBlogRouter.post('/details', optionalAuthenticate, getLiveBlogById);
liveBlogRouter.post('/by-id', optionalAuthenticate, getLiveBlogById);

liveBlogRouter.post('/posts/list', optionalAuthenticate, getLiveBlogPosts);
liveBlogRouter.post('/posts/details', optionalAuthenticate, getLiveBlogPosts);

liveBlogRouter.post(
  '/create',
  authenticate,
  requirePermission('news.create'),
  validateRequest(createLiveBlogSchema),
  createLiveBlog,
);

liveBlogRouter.post(
  '/update',
  authenticate,
  requirePermission('news.update'),
  validateRequest(updateLiveBlogSchema),
  updateLiveBlog,
);

liveBlogRouter.post(
  '/delete',
  authenticate,
  requirePermission('news.delete'),
  deleteLiveBlog,
);

liveBlogRouter.post(
  '/start',
  authenticate,
  requirePermission('news.publish'),
  startLiveBlog,
);

liveBlogRouter.post(
  '/end',
  authenticate,
  requirePermission('news.publish'),
  endLiveBlog,
);

liveBlogRouter.post(
  '/posts/create',
  authenticate,
  requirePermission('news.create'),
  validateRequest(createLiveBlogPostSchema),
  createLiveBlogPost,
);

liveBlogRouter.post(
  '/posts/update',
  authenticate,
  requirePermission('news.update'),
  validateRequest(updateLiveBlogPostSchema),
  updateLiveBlogPost,
);

liveBlogRouter.post(
  '/posts/delete',
  authenticate,
  requirePermission('news.delete'),
  deleteLiveBlogPost,
);

liveBlogRouter.post(
  '/posts/pin',
  authenticate,
  requirePermission('news.update'),
  pinLiveBlogPost,
);

liveBlogRouter.post(
  '/posts/unpin',
  authenticate,
  requirePermission('news.update'),
  unpinLiveBlogPost,
);
