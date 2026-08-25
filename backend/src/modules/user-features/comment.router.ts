import { Router } from 'express';
import { addComment, getNewsComments, updateComment, deleteComment } from './userFeatures.controller';
import { authenticate, optionalAuthenticate } from '../../middleware/auth.middleware';

/**
 * Comment Router
 * User Comments Management Endpoints
 */
export const commentRouter = Router();

// GET /api/v1/news/:newsId/comments (Get comments for a news article)
commentRouter.get('/news/:newsId/comments', optionalAuthenticate, getNewsComments);

// POST /api/v1/news/:newsId/comments (Add comment to news article - Public or Authenticated)
commentRouter.post('/news/:newsId/comments', optionalAuthenticate, addComment);
commentRouter.post('/comments', optionalAuthenticate, addComment);
commentRouter.post('/comments/add', optionalAuthenticate, addComment);

// PUT /api/v1/comments/:id (Update existing comment)
commentRouter.put('/comments/:id', authenticate, updateComment);

// DELETE /api/v1/comments/:id (Delete comment)
commentRouter.delete('/comments/:id', authenticate, deleteComment);
