import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import slugify from 'slugify';
import { News, NewsStatus } from '../news/news.model';
import { Category } from '../categories/category.model';
import { Review, ReviewStatus } from '../news/review.model';
import { NewsTesterService } from '../news/newsTester.service';
import { Notification } from '../notifications/notification.model';
import { User } from '../users/user.model';
import { Role } from '../roles/role.model';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { parsePagination } from '../../common/utils/pagination';

/**
 * GET /api/v1/reporter/dashboard
 */
export const getReporterDashboard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;

    const [
      totalNews,
      draftCount,
      submittedCount,
      inReviewCount,
      approvedCount,
      publishedCount,
      changesRequestedCount,
      viewsAggregation,
      recentNews,
    ] = await Promise.all([
      News.countDocuments({ author: reporterId }),
      News.countDocuments({ author: reporterId, status: NewsStatus.DRAFT }),
      News.countDocuments({ author: reporterId, status: NewsStatus.SUBMITTED }),
      News.countDocuments({ author: reporterId, status: NewsStatus.IN_REVIEW }),
      News.countDocuments({ author: reporterId, status: NewsStatus.APPROVED }),
      News.countDocuments({ author: reporterId, status: NewsStatus.PUBLISHED }),
      News.countDocuments({ author: reporterId, status: NewsStatus.CHANGES_REQUESTED }),
      News.aggregate([
        { $match: { author: new mongoose.Types.ObjectId(reporterId) } },
        { $group: { _id: null, totalViews: { $sum: '$views' }, totalShares: { $sum: '$shares' } } },
      ]),
      News.find({ author: reporterId })
        .sort({ updatedAt: -1 })
        .limit(5)
        .populate('category', 'name slug'),
    ]);

    const totalViews = viewsAggregation[0]?.totalViews || 0;
    const totalShares = viewsAggregation[0]?.totalShares || 0;

    return sendSuccess(res, 'Reporter dashboard stats retrieved', {
      stats: {
        totalNews,
        draftCount,
        submittedCount,
        inReviewCount,
        approvedCount,
        publishedCount,
        changesRequestedCount,
        totalViews,
        totalShares,
      },
      recentNews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/reporter/news
 */
export const getReporterNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { limit, skip, getMeta } = parsePagination(req);
    const { status, search } = req.query;

    const filter: Record<string, unknown> = { author: reporterId };
    if (status) filter.status = status;
    if (search && String(search).trim().length > 0) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ title: regex }, { shortDescription: regex }];
    }

    const [newsList, total] = await Promise.all([
      News.find(filter)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('category', 'name nameHindi slug')
        .populate('subCategory', 'name nameHindi slug'),
      News.countDocuments(filter),
    ]);

    return sendSuccess(res, 'Reporter news articles retrieved', {
      news: newsList,
      meta: getMeta(total),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/reporter/news/:id
 */
export const getReporterNewsById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;

    const news = await News.findOne({ _id: id, author: reporterId })
      .populate('category', 'name nameHindi slug')
      .populate('subCategory', 'name nameHindi slug')
      .populate('tags', 'name slug');

    if (!news) throw ApiError.notFound('News article not found');
    return sendSuccess(res, 'Reporter news article retrieved', news);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/reporter/news
 */
export const createReporterNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const {
      title,
      titleHindi,
      slug,
      shortDescription,
      content,
      excerpt,
      featuredImage,
      imageUrl,
      category,
      subCategory,
      tags,
      state,
      district,
      tehsil,
      place,
      address,
      youtubeVideoUrl,
      isFeatured,
      isBreaking,
      seoTitle,
      seoDescription,
      seoKeywords,
      status,
    } = req.body || {};

    if (!title || !content || !category) {
      throw ApiError.badRequest('Title, content, and category are required');
    }

    let finalSlug = slug ? slugify(slug, { lower: true, strict: true }) : slugify(title, { lower: true, strict: true });
    const existing = await News.findOne({ slug: finalSlug });
    if (existing) {
      finalSlug = `${finalSlug}-${Date.now()}`;
    }

    const finalImage = featuredImage || imageUrl || req.body.image;
    const targetStatus = status && Object.values(NewsStatus).includes(status) ? status : NewsStatus.DRAFT;

    let finalCategory = category;
    if (category === 'SPECIAL_BREAKING' || category === 'SPECIAL_TRENDING' || category === 'SPECIAL_HERO') {
      const slugMap: Record<string, string> = {
        SPECIAL_BREAKING: 'breaking-news',
        SPECIAL_TRENDING: 'trending-news',
        SPECIAL_HERO: 'main-news',
      };
      const catDoc = await Category.findOne({ slug: slugMap[category] });
      if (catDoc) finalCategory = catDoc._id;
    }

    const news = await News.create({
      title,
      titleHindi: titleHindi || title,
      slug: finalSlug,
      shortDescription: shortDescription || excerpt || (content ? content.substring(0, 180) + '...' : ''),
      content,
      excerpt,
      featuredImage: finalImage,
      image: finalImage,
      imageUrl: finalImage,
      category: finalCategory,
      subCategory: subCategory || null,
      tags: tags || [],
      state: state || null,
      district: district || null,
      tehsil: tehsil || null,
      place: place || district || null,
      address: address || null,
      youtubeVideoUrl: youtubeVideoUrl || null,
      isFeatured: isFeatured === true || isFeatured === 'true',
      isBreaking: isBreaking === true || isBreaking === 'true',
      author: reporterId,
      status: targetStatus,
      seoTitle,
      seoDescription,
      seoKeywords,
      createdBy: reporterId,
    });

    const populated = await News.findById(news._id)
      .populate('category', 'name nameHindi slug')
      .populate('subCategory', 'name nameHindi slug')
      .populate('author', 'firstName lastName displayName avatar');

    return sendSuccess(res, 'News article created successfully', populated, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/reporter/news/:id
 */
export const updateReporterNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;

    const news = await News.findOne({ _id: id, author: reporterId });
    if (!news) throw ApiError.notFound('News article not found');

    if (news.status === NewsStatus.SUBMITTED || news.status === NewsStatus.PUBLISHED) {
      throw ApiError.badRequest(`Cannot edit news in ${news.status} status. Cancel submission first.`);
    }

    const fields = [
      'title',
      'titleHindi',
      'shortDescription',
      'content',
      'excerpt',
      'featuredImage',
      'image',
      'imageUrl',
      'category',
      'subCategory',
      'tags',
      'state',
      'district',
      'tehsil',
      'place',
      'address',
      'youtubeVideoUrl',
      'isFeatured',
      'isBreaking',
      'seoTitle',
      'seoDescription',
      'seoKeywords',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        (news as any)[field] = req.body[field];
      }
    });

    if (news.category === 'SPECIAL_BREAKING' || news.category === 'SPECIAL_TRENDING' || news.category === 'SPECIAL_HERO') {
      const slugMap: Record<string, string> = {
        SPECIAL_BREAKING: 'breaking-news',
        SPECIAL_TRENDING: 'trending-news',
        SPECIAL_HERO: 'main-news',
      };
      const catDoc = await Category.findOne({ slug: slugMap[news.category] });
      if (catDoc) news.category = catDoc._id;
    }

    if (req.body.imageUrl && !req.body.featuredImage) {
      news.featuredImage = req.body.imageUrl;
      news.image = req.body.imageUrl;
    }

    if (req.body.slug && req.body.slug !== news.slug) {
      news.slug = slugify(req.body.slug, { lower: true, strict: true });
    }

    // If reporter was editing after changes requested, reset status to DRAFT
    if (news.status === NewsStatus.CHANGES_REQUESTED) {
      news.status = NewsStatus.DRAFT;
    }

    news.updatedBy = reporterId as any;
    await news.save();

    const updated = await News.findById(id)
      .populate('category', 'name nameHindi slug')
      .populate('subCategory', 'name nameHindi slug')
      .populate('author', 'firstName lastName displayName avatar');

    return sendSuccess(res, 'News article updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/reporter/news/:id
 */
export const deleteReporterNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;

    const news = await News.findOne({ _id: id, author: reporterId });
    if (!news) throw ApiError.notFound('News article not found');

    if (news.status === NewsStatus.PUBLISHED) {
      throw ApiError.badRequest('Published news articles cannot be deleted directly by reporter');
    }

    await News.deleteOne({ _id: id });
    return sendSuccess(res, 'News draft deleted successfully', {});
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/reporter/news/:id/submit
 */
export const submitReporterNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;

    const news = await News.findOne({ _id: id, author: reporterId });
    if (!news) throw ApiError.notFound('News article not found');

    // Run automated test before submission
    const testResult = await NewsTesterService.validateNews(news);
    if (!testResult.passed) {
      return sendSuccess(res, 'Automated test failed. Please fix validation errors before submitting.', {
        submitted: false,
        testResult,
      }, 400);
    }

    news.status = NewsStatus.SUBMITTED;
    await news.save();

    // Create review entry for subadmin
    await Review.create({
      newsId: news._id,
      reviewerId: reporterId,
      status: ReviewStatus.PENDING,
      comment: 'Submitted by reporter for SubAdmin review',
      testResults: testResult,
    });

    // Notify SubAdmins & Admins via Bell & Push notifications with reporter details
    const reporterUser = await User.findById(reporterId);
    const reporterName = reporterUser ? (reporterUser.displayName || `${reporterUser.firstName} ${reporterUser.lastName || ''}`).trim() : 'संवाददाता';

    const subadmins = await User.find({
      $or: [
        { role: { $in: ['SUBADMIN', 'ADMIN', 'SUPERADMIN'] } },
        { isSubAdmin: true },
        { isSuperAdmin: true },
        { isAdmin: true },
      ],
    }).select('_id');

    if (subadmins.length > 0) {
      const notifs = subadmins.map((sa) => ({
        recipient: sa._id,
        recipientType: 'USER',
        title: 'नई खबर समीक्षा हेतु प्राप्त हुई',
        body: `संवाददाता ${reporterName} ने खबर "${news.title}" समीक्षा हेतु सबमिट की है।`,
        type: 'NEWS_SUBMITTED',
        data: { newsId: news._id.toString(), authorName: reporterName, title: news.title },
        deepLink: { route: '/dashboard/subadmin?tab=pending', resourceId: news._id.toString() },
        status: 'SENT',
        sentAt: new Date(),
      }));
      await Notification.insertMany(notifs);
    }

    return sendSuccess(res, 'Article submitted for SubAdmin review successfully', {
      news,
      testResult,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/reporter/news/:id/cancel-submit
 */
export const cancelSubmitReporterNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;

    const news = await News.findOne({ _id: id, author: reporterId });
    if (!news) throw ApiError.notFound('News article not found');

    if (news.status !== NewsStatus.SUBMITTED) {
      throw ApiError.badRequest('Can only cancel submission for articles in SUBMITTED status');
    }

    news.status = NewsStatus.DRAFT;
    await news.save();

    return sendSuccess(res, 'Submission cancelled and reverted to DRAFT', news);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/reporter/news/:id/test
 */
export const testReporterNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;

    const news = await News.findOne({ _id: id, author: reporterId });
    if (!news) throw ApiError.notFound('News article not found');

    const result = await NewsTesterService.validateNews(news);

    if (news.status === NewsStatus.DRAFT) {
      news.status = NewsStatus.TESTING;
      await news.save();
    }

    return sendSuccess(res, 'Automated news test completed', result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/reporter/news/:id/test-result
 */
export const getReporterNewsTestResult = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;

    const news = await News.findOne({ _id: id, author: reporterId });
    if (!news) throw ApiError.notFound('News article not found');

    const result = await NewsTesterService.validateNews(news);
    return sendSuccess(res, 'Automated news test result retrieved', result);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/reporter/news/:id/media
 */
export const attachReporterNewsMedia = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;
    const { mediaUrl, mediaType = 'IMAGE' } = req.body || {};

    const news = await News.findOne({ _id: id, author: reporterId });
    if (!news) throw ApiError.notFound('News article not found');

    if (mediaType === 'IMAGE') {
      news.featuredImage = mediaUrl;
      news.image = mediaUrl;
      news.imageUrl = mediaUrl;
    }
    await news.save();

    return sendSuccess(res, 'Media attached to news article successfully', news);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/reporter/news/:id/media/:mediaId
 */
export const detachReporterNewsMedia = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;

    const news = await News.findOne({ _id: id, author: reporterId });
    if (!news) throw ApiError.notFound('News article not found');

    news.featuredImage = undefined;
    news.image = undefined;
    news.imageUrl = undefined;
    await news.save();

    return sendSuccess(res, 'Media detached successfully', news);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/reporter/news/:id/reviews
 */
export const getReporterNewsReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;

    const news = await News.findOne({ _id: id, author: reporterId });
    if (!news) throw ApiError.notFound('News article not found');

    const reviews = await Review.find({ newsId: id })
      .sort({ createdAt: -1 })
      .populate('reviewerId', 'firstName lastName displayName avatar role');

    return sendSuccess(res, 'News article review history retrieved', reviews);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/reporter/news/:id/status
 */
export const getReporterNewsStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterId = req.user?.id;
    const { id } = req.params;

    const news = await News.findOne({ _id: id, author: reporterId }).select('_id title status rejectionReason editorNotes updatedAt publishedAt');
    if (!news) throw ApiError.notFound('News article not found');

    return sendSuccess(res, 'News status retrieved', {
      status: news.status,
      rejectionReason: news.rejectionReason,
      editorNotes: news.editorNotes,
      updatedAt: news.updatedAt,
      publishedAt: news.publishedAt,
    });
  } catch (error) {
    next(error);
  }
};
