import { Request, Response, NextFunction } from 'express';
import { News, NewsStatus } from '../news/news.model';
import { Review, ReviewStatus } from '../news/review.model';
import { NewsTesterService } from '../news/newsTester.service';
import { User } from '../users/user.model';
import { Comment } from '../user-features/comment.model';
import { Notification } from '../notifications/notification.model';
import { syncBreakingNewsForArticle } from '../special-content/breakingNews.controller';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { parsePagination } from '../../common/utils/pagination';

/**
 * GET /api/v1/subadmin/dashboard
 */
export const getSubAdminDashboard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [
      pendingReviewCount,
      inReviewCount,
      approvedCount,
      changesRequestedCount,
      rejectedCount,
      totalReporters,
      recentSubmissions,
    ] = await Promise.all([
      News.countDocuments({ status: NewsStatus.SUBMITTED }),
      News.countDocuments({ status: NewsStatus.IN_REVIEW }),
      News.countDocuments({ status: NewsStatus.APPROVED }),
      News.countDocuments({ status: NewsStatus.CHANGES_REQUESTED }),
      News.countDocuments({ status: NewsStatus.REJECTED }),
      User.countDocuments({ isReporter: true }),
      News.find({ status: { $in: [NewsStatus.SUBMITTED, NewsStatus.IN_REVIEW] } })
        .sort({ updatedAt: -1 })
        .limit(10)
        .populate('author', 'firstName lastName displayName avatar')
        .populate('category', 'name slug'),
    ]);

    return sendSuccess(res, 'SubAdmin dashboard stats retrieved', {
      stats: {
        pendingReviewCount,
        inReviewCount,
        approvedCount,
        changesRequestedCount,
        rejectedCount,
        totalReporters,
      },
      recentSubmissions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/subadmin/news
 */
export const getSubAdminNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { status, category, reporterId, search } = req.query;

    const filter: Record<string, unknown> = {};
    if (status) {
      filter.status = status;
    } else {
      filter.status = {
        $in: [
          NewsStatus.SUBMITTED,
          NewsStatus.IN_REVIEW,
          NewsStatus.APPROVED,
          NewsStatus.CHANGES_REQUESTED,
          NewsStatus.REJECTED,
          NewsStatus.PUBLISHED,
        ],
      };
    }

    if (category) filter.category = category;
    if (reporterId) filter.author = reporterId;

    if (search && String(search).trim().length > 0) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ title: regex }, { shortDescription: regex }];
    }

    const [newsList, total] = await Promise.all([
      News.find(filter)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('author', 'firstName lastName displayName avatar email')
        .populate('category', 'name nameHindi slug')
        .populate('subCategory', 'name nameHindi slug'),
      News.countDocuments(filter),
    ]);

    return sendSuccess(res, 'SubAdmin review news list retrieved', {
      news: newsList,
      meta: getMeta(total),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/subadmin/news/:id
 */
export const getSubAdminNewsById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const news = await News.findById(id)
      .populate('author', 'firstName lastName displayName avatar email phone')
      .populate('category', 'name nameHindi slug')
      .populate('subCategory', 'name nameHindi slug')
      .populate('tags', 'name slug');

    if (!news) throw ApiError.notFound('News article not found');

    const reviews = await Review.find({ newsId: id })
      .sort({ createdAt: -1 })
      .populate('reviewerId', 'firstName lastName displayName role');

    return sendSuccess(res, 'SubAdmin news article details retrieved', {
      news,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/subadmin/news/:id/review
 */
export const postSubAdminNewsReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subAdminId = req.user?.id;
    const { id } = req.params;
    const { status, comment } = req.body || {};

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    const testResult = await NewsTesterService.validateNews(news);

    let newStatus = news.status;
    if (status === 'APPROVED' || status === 'approved') newStatus = NewsStatus.APPROVED;
    else if (status === 'REJECTED' || status === 'rejected') newStatus = NewsStatus.REJECTED;
    else if (status === 'CHANGES_REQUESTED' || status === 'changes_requested') newStatus = NewsStatus.CHANGES_REQUESTED;
    else if (status === 'IN_REVIEW' || status === 'in_review') newStatus = NewsStatus.IN_REVIEW;

    news.status = newStatus;
    if (comment) news.editorNotes = comment;
    await news.save();

    const review = await Review.create({
      newsId: news._id,
      reviewerId: subAdminId,
      status: newStatus as any,
      comment,
      testResults: testResult,
    });

    // Send notification to Reporter
    await Notification.create({
      recipient: news.author,
      recipientType: 'USER',
      title: `Article Status Updated: ${newStatus}`,
      body: `SubAdmin updated article "${news.title}" to ${newStatus}.${comment ? ` Note: ${comment}` : ''}`,
      type: newStatus === NewsStatus.APPROVED ? 'NEWS_APPROVED' : 'NEWS_CHANGES_REQUESTED',
      data: { newsId: news._id.toString(), status: newStatus },
      deepLink: { route: '/reporter/news', resourceId: news._id.toString() },
      status: 'SENT',
      sentAt: new Date(),
    });

    return sendSuccess(res, `Review submitted and article status set to ${newStatus}`, {
      news,
      review,
      testResult,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/subadmin/news/:id
 */
export const updateSubAdminNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    const fields = [
      'title',
      'titleHindi',
      'shortDescription',
      'content',
      'excerpt',
      'featuredImage',
      'category',
      'subCategory',
      'tags',
      'state',
      'district',
      'tehsil',
      'editorNotes',
      'seoTitle',
      'seoDescription',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        (news as any)[field] = req.body[field];
      }
    });

    news.updatedBy = req.user?.id as any;
    await news.save();

    return sendSuccess(res, 'Article updated by SubAdmin', news);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/subadmin/news/:id/test
 */
export const testSubAdminNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    const result = await NewsTesterService.validateNews(news);
    return sendSuccess(res, 'SubAdmin news automated test completed', result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/subadmin/news/:id/test-result
 */
export const getSubAdminNewsTestResult = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    const result = await NewsTesterService.validateNews(news);
    return sendSuccess(res, 'SubAdmin news test result retrieved', result);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/subadmin/news/:id/approve
 */
export const approveSubAdminNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subAdminId = req.user?.id;
    const { id } = req.params;

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    news.status = NewsStatus.APPROVED;
    await news.save();
    await syncBreakingNewsForArticle(news);

    const review = await Review.create({
      newsId: news._id,
      reviewerId: subAdminId,
      status: ReviewStatus.APPROVED,
      comment: 'Verified and approved by SubAdmin. Ready for Admin publishing.',
    });

    // Send notification to Reporter
    await Notification.create({
      recipient: news.author,
      recipientType: 'USER',
      title: 'आपकी खबर स्वीकृत हुई (Article Approved)',
      body: `सब-एडमिन द्वारा आपकी खबर "${news.title}" स्वीकृत कर ली गई है और मुख्य एडमिन को लाइव प्रकाशन हेतु भेज दी गई है।`,
      type: 'NEWS_APPROVED',
      data: { newsId: news._id.toString() },
      deepLink: { route: '/dashboard/reporter?tab=submissions', resourceId: news._id.toString() },
      status: 'SENT',
      sentAt: new Date(),
    });

    // Notify Chief Admin users that news is ready for final publishing
    const adminUsers = await User.find({
      $or: [{ role: { $in: ['ADMIN', 'SUPERADMIN'] } }, { isAdmin: true }, { isSuperAdmin: true }],
    }).select('_id');

    if (adminUsers.length > 0) {
      const adminNotifs = adminUsers.map((admin) => ({
        recipient: admin._id,
        recipientType: 'USER',
        title: 'स्वीकृत खबर लाइव प्रकाशन हेतु तैयार',
        body: `सब-एडमिन ने खबर "${news.title}" को स्वीकृत कर दिया है। अंतिम लाइव पब्लिशिंग हेतु तैयार है।`,
        type: 'NEWS_APPROVED',
        data: { newsId: news._id.toString() },
        deepLink: { route: '/admin/news', resourceId: news._id.toString() },
        status: 'SENT',
        sentAt: new Date(),
      }));
      await Notification.insertMany(adminNotifs);
    }

    return sendSuccess(res, 'News approved successfully by SubAdmin. Ready for Admin final publishing.', {
      news,
      review,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/subadmin/news/:id/reject
 */
export const rejectSubAdminNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subAdminId = req.user?.id;
    const { id } = req.params;
    const { reason } = req.body || {};

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    news.status = NewsStatus.REJECTED;
    if (reason) news.rejectionReason = reason;
    await news.save();

    const review = await Review.create({
      newsId: news._id,
      reviewerId: subAdminId,
      status: ReviewStatus.REJECTED,
      comment: reason || 'Article rejected by SubAdmin',
    });

    await Notification.create({
      recipient: news.author,
      recipientType: 'USER',
      title: 'Article Rejected',
      body: `Your article "${news.title}" was rejected. Reason: ${reason || 'Not meeting publication guidelines'}`,
      type: 'NEWS_REJECTED',
      data: { newsId: news._id.toString() },
      deepLink: { route: '/reporter/news', resourceId: news._id.toString() },
      status: 'SENT',
      sentAt: new Date(),
    });

    return sendSuccess(res, 'News article rejected by SubAdmin', { news, review });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/subadmin/news/:id/request-changes
 */
export const requestChangesSubAdminNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subAdminId = req.user?.id;
    const { id } = req.params;
    const { comment } = req.body || {};

    if (!comment) throw ApiError.badRequest('Comment explaining requested changes is required');

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    news.status = NewsStatus.CHANGES_REQUESTED;
    news.editorNotes = comment;
    await news.save();

    const review = await Review.create({
      newsId: news._id,
      reviewerId: subAdminId,
      status: ReviewStatus.CHANGES_REQUESTED,
      comment,
    });

    await Notification.create({
      recipient: news.author,
      recipientType: 'USER',
      title: 'Changes Requested for Article',
      body: `SubAdmin requested changes for "${news.title}": ${comment}`,
      type: 'NEWS_CHANGES_REQUESTED',
      data: { newsId: news._id.toString() },
      deepLink: { route: '/reporter/news', resourceId: news._id.toString() },
      status: 'SENT',
      sentAt: new Date(),
    });

    return sendSuccess(res, 'Changes requested for article', { news, review });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/subadmin/news/:id/cancel-review
 */
export const cancelReviewSubAdminNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    news.status = NewsStatus.SUBMITTED;
    await news.save();

    return sendSuccess(res, 'Review cancelled. Status reverted to SUBMITTED.', news);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/subadmin/reviews
 */
export const getSubAdminReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);

    const [reviews, total] = await Promise.all([
      Review.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({ path: 'newsId', select: 'title slug status category' })
        .populate('reviewerId', 'firstName lastName displayName role'),
      Review.countDocuments(),
    ]);

    return sendSuccess(res, 'Reviews list retrieved', {
      reviews,
      meta: getMeta(total),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/subadmin/reviews/:id
 */
export const getSubAdminReviewById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const review = await Review.findById(id)
      .populate('newsId')
      .populate('reviewerId', 'firstName lastName displayName role');

    if (!review) throw ApiError.notFound('Review record not found');

    return sendSuccess(res, 'Review details retrieved', review);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/subadmin/reporters
 */
export const getSubAdminReporters = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);

    const [reporters, total] = await Promise.all([
      User.find({ isReporter: true })
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments({ isReporter: true }),
    ]);

    return sendSuccess(res, 'Reporters list retrieved', {
      reporters,
      meta: getMeta(total),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/subadmin/comments
 */
export const getSubAdminComments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);

    const [comments, total] = await Promise.all([
      Comment.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'firstName lastName displayName email')
        .populate('news', 'title slug'),
      Comment.countDocuments(),
    ]);

    return sendSuccess(res, 'Comments list retrieved for moderation', {
      comments,
      meta: getMeta(total),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/subadmin/comments/:id
 */
export const deleteSubAdminComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id);
    if (!comment) throw ApiError.notFound('Comment not found');

    await Comment.deleteOne({ _id: id });
    return sendSuccess(res, 'Comment moderated and deleted successfully', {});
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/subadmin/reports
 */
export const getSubAdminReports = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reportData = {
      approvedThisMonth: await News.countDocuments({ status: NewsStatus.APPROVED }),
      rejectedThisMonth: await News.countDocuments({ status: NewsStatus.REJECTED }),
      pendingReview: await News.countDocuments({ status: NewsStatus.SUBMITTED }),
      changesRequested: await News.countDocuments({ status: NewsStatus.CHANGES_REQUESTED }),
    };

    return sendSuccess(res, 'Editorial moderation report generated', reportData);
  } catch (error) {
    next(error);
  }
};
