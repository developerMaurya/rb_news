import { Router } from 'express';
import { addBookmark, getBookmarks, removeBookmark } from './userFeatures.controller';
import { authenticate } from '../../middleware/auth.middleware';

/**
 * Bookmark Router
 * User Article Bookmarks Management Endpoints
 */
export const bookmarkRouter = Router();

// POST /api/v1/bookmarks/:newsId (Bookmark an article)
bookmarkRouter.post('/:newsId', authenticate, addBookmark);

// GET /api/v1/bookmarks (List user's bookmarked articles)
bookmarkRouter.get('/', authenticate, getBookmarks);

// DELETE /api/v1/bookmarks/:newsId (Remove bookmarked article)
bookmarkRouter.delete('/:newsId', authenticate, removeBookmark);
