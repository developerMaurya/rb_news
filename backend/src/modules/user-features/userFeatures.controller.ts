import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../users/user.model';
import { Bookmark } from './bookmark.model';
import { Comment } from './comment.model';
import { News } from '../news/news.model';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { parsePagination } from '../../common/utils/pagination';

/**
 * GET /api/v1/profile
 */
export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const user = await User.findById(userId).populate('roles', 'name code').select('-password');
    if (!user) throw ApiError.notFound('User profile not found');
    return sendSuccess(res, 'User profile retrieved successfully', user);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/profile
 */
export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { firstName, lastName, displayName, phone, bio, avatar } = req.body || {};

    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (displayName !== undefined) user.displayName = displayName;
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();
    const updated = await User.findById(userId).populate('roles', 'name code').select('-password');
    return sendSuccess(res, 'Profile updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/profile/password
 */
export const updatePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      throw ApiError.badRequest('Current password and new password are required');
    }

    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');

    const isValid = await user.matchPassword(currentPassword);
    if (!isValid) throw ApiError.badRequest('Current password does not match');

    user.passwordHash = newPassword;
    await user.save();

    return sendSuccess(res, 'Password changed successfully', {});
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/bookmarks/:newsId
 */
export const addBookmark = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { newsId } = req.params;

    const news = await News.findById(newsId);
    if (!news) throw ApiError.notFound('News article not found');

    const existing = await Bookmark.findOne({ user: userId, news: newsId });
    if (existing) {
      return sendSuccess(res, 'Article is already bookmarked', existing);
    }

    const bookmark = await Bookmark.create({ user: userId, news: newsId });
    return sendSuccess(res, 'Article bookmarked successfully', bookmark, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/bookmarks
 */
export const getBookmarks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { limit, skip, getMeta } = parsePagination(req);

    const [bookmarks, total] = await Promise.all([
      Bookmark.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'news',
          select: 'title slug excerpt featuredImage publishedAt category',
          populate: { path: 'category', select: 'name slug' },
        }),
      Bookmark.countDocuments({ user: userId }),
    ]);

    return sendSuccess(res, 'Bookmarks retrieved successfully', {
      bookmarks,
      meta: getMeta(total),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/bookmarks/:newsId
 */
export const removeBookmark = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { newsId } = req.params;

    await Bookmark.deleteOne({ user: userId, news: newsId });
    return sendSuccess(res, 'Bookmark removed successfully', {});
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/news/:newsId/comments
 */
export const addComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { newsId } = req.params;
    const { content, parent, userName, authorName, userEmail, rating } = req.body || {};

    if (!content || String(content).trim().length === 0) {
      throw ApiError.badRequest('Comment content is required');
    }

    const news = await News.findById(newsId);
    if (!news) throw ApiError.notFound('News article not found');

    const comment = await Comment.create({
      news: newsId,
      user: userId || null,
      userName: authorName || userName || (req.user ? (req.user as any).displayName || (req.user as any).firstName || req.user.email : 'जन पाठक (Reader)'),
      userEmail: userEmail || req.user?.email || '',
      rating: rating ? Number(rating) : 5,
      content: String(content).trim(),
      parent: parent || null,
      isApproved: true,
    });

    const populated = await Comment.findById(comment._id).populate('user', 'firstName lastName displayName avatar');
    return sendSuccess(res, 'Comment posted successfully', populated || comment, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/news/:newsId/comments
 */
export const getNewsComments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { newsId } = req.params;
    const { limit, skip, getMeta } = parsePagination(req);

    const [comments, total] = await Promise.all([
      Comment.find({ news: newsId, isApproved: true })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'firstName lastName displayName avatar'),
      Comment.countDocuments({ news: newsId, isApproved: true }),
    ]);

    return sendSuccess(res, 'Comments retrieved successfully', {
      comments,
      meta: getMeta(total),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/comments/:id
 */
export const updateComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { content } = req.body || {};

    const comment = await Comment.findById(id);
    if (!comment) throw ApiError.notFound('Comment not found');

    if (comment.user.toString() !== userId && !req.user?.roleCodes?.includes('ADMIN')) {
      throw ApiError.forbidden('You can only edit your own comment');
    }

    if (content) comment.content = String(content).trim();
    await comment.save();

    return sendSuccess(res, 'Comment updated successfully', comment);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/comments/:id
 */
export const deleteComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    const comment = await Comment.findById(id);
    if (!comment) throw ApiError.notFound('Comment not found');

    const isAdminOrSubAdmin = req.user?.roleCodes?.some((rc) => ['ADMIN', 'SUBADMIN', 'SUPERADMIN'].includes(rc));
    if (comment.user.toString() !== userId && !isAdminOrSubAdmin) {
      throw ApiError.forbidden('You can only delete your own comment');
    }

    await Comment.deleteOne({ _id: id });
    return sendSuccess(res, 'Comment deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
