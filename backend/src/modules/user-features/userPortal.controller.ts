import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { User } from '../users/user.model';
import { News, NewsStatus } from '../news/news.model';
import { Bookmark } from './bookmark.model';
import { Comment } from './comment.model';
import { NewsLike } from './newsLike.model';
import { ReadingHistory } from './readingHistory.model';
import { UserFollow } from './userFollow.model';
import { UserSettings } from './userSettings.model';
import { Notification } from '../notifications/notification.model';
import { Category } from '../categories/category.model';
import { State } from '../locations/state.model';
import { District } from '../locations/district.model';
import { Plan, UserSubscription } from '../subscriptions/plan.model';
import { NewsRequest } from './newsRequest.model';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { isValidObjectId } from '../../common/utils/sanitize';

/**
 * 1. POST /api/v1/user/dashboard
 * Aggregated User Dashboard payload including user stats, recommendations, latest news, and followed news.
 */
export const getUserDashboard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const page = Math.max(1, Number(req.body.pagination?.page || 1));
    const limit = Math.max(1, Math.min(50, Number(req.body.pagination?.limit || 20)));

    const userDoc = await User.findById(userId).select('firstName lastName displayName email phone avatar profileImage roleCodes');

    // Run parallel counts & fetches for stats
    const [savedCount, likedCount, commentsCount, followingCount, savedDocs, follows] = await Promise.all([
      Bookmark.countDocuments({ user: userId }),
      NewsLike.countDocuments({ user: userId }),
      Comment.countDocuments({ user: userId }),
      UserFollow.countDocuments({ user: userId }),
      Bookmark.find({ user: userId }).sort({ createdAt: -1 }).limit(6).populate({
        path: 'news',
        populate: [
          { path: 'category', select: 'name nameHindi slug' },
          { path: 'author', select: 'firstName lastName displayName avatar' },
        ],
      }),
      UserFollow.find({ user: userId }),
    ]);

    const followedCategoryIds = follows.filter((f) => f.type === 'category').map((f) => f.targetId);
    const followedStateIds = follows.filter((f) => f.type === 'state').map((f) => f.targetId);

    // Fetch news sections
    const populateNews = (query: any) =>
      query
        .populate('category', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName avatar')
        .populate('state', 'name nameHindi code')
        .populate('district', 'name nameHindi');

    const [latestNews, trendingNews, recommendedNews, followedCategoryNews, followedStateNews] = await Promise.all([
      populateNews(News.find({ status: NewsStatus.PUBLISHED }).sort({ publishedAt: -1, createdAt: -1 }).limit(10)),
      populateNews(News.find({ status: NewsStatus.PUBLISHED }).sort({ views: -1, isTrending: -1, publishedAt: -1 }).limit(10)),
      populateNews(News.find({ status: NewsStatus.PUBLISHED, isFeatured: true }).sort({ publishedAt: -1 }).limit(10)),
      followedCategoryIds.length > 0
        ? populateNews(News.find({ status: NewsStatus.PUBLISHED, category: { $in: followedCategoryIds } }).sort({ publishedAt: -1 }).limit(10))
        : Promise.resolve([]),
      followedStateIds.length > 0
        ? populateNews(News.find({ status: NewsStatus.PUBLISHED, state: { $in: followedStateIds } }).sort({ publishedAt: -1 }).limit(10))
        : Promise.resolve([]),
    ]);

    const savedNewsItems = savedDocs.map((b) => b.news).filter(Boolean);

    return sendSuccess(res, 'User dashboard fetched successfully', {
      user: {
        id: userDoc?._id,
        name: userDoc?.displayName || `${userDoc?.firstName || ''} ${userDoc?.lastName || ''}`.trim() || 'पाठक',
        email: userDoc?.email,
        mobile: userDoc?.phone || (userDoc as any)?.phoneNumber,
        profileImage: userDoc?.avatar || (userDoc as any)?.profileImage || 'https://picsum.photos/seed/jansamvad-user/200/200',
      },
      stats: {
        savedNews: savedCount,
        likedNews: likedCount,
        comments: commentsCount,
        following: followingCount,
      },
      recommendedNews,
      latestNews,
      trendingNews,
      followedCategoryNews,
      followedStateNews,
      savedNews: savedNewsItems,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. GET /api/v1/user/profile
 */
export const getUserProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userDoc = await User.findById(req.user?.id).select('-password');
    if (!userDoc) throw ApiError.notFound('User profile not found');
    return sendSuccess(res, 'Profile retrieved successfully', userDoc);
  } catch (error) {
    next(error);
  }
};

/**
 * 3. PUT /api/v1/user/profile
 */
export const updateUserProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, displayName, mobile, phone, phoneNumber, email, profileImage, avatar } = req.body;
    const userDoc = await User.findById(req.user?.id);
    if (!userDoc) throw ApiError.notFound('User not found');

    if (name || displayName) userDoc.displayName = name || displayName;
    if (mobile || phone || phoneNumber) userDoc.phone = mobile || phone || phoneNumber;
    if (email) userDoc.email = email;
    if (profileImage || avatar) userDoc.avatar = profileImage || avatar;

    await userDoc.save();
    return sendSuccess(res, 'Profile updated successfully', userDoc);
  } catch (error) {
    next(error);
  }
};

/**
 * 4. POST /api/v1/user/saved-news (Save)
 */
export const saveNewsArticle = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { newsId, id } = req.body;
    const targetNewsId = newsId || id;
    if (!isValidObjectId(targetNewsId)) throw ApiError.badRequest('Invalid newsId format');

    const bookmark = await Bookmark.findOneAndUpdate(
      { user: userId, news: targetNewsId },
      { user: userId, news: targetNewsId },
      { upsert: true, new: true }
    );
    return sendSuccess(res, 'News saved successfully', bookmark);
  } catch (error) {
    next(error);
  }
};

/**
 * 5. DELETE /api/v1/user/saved-news (Remove)
 */
export const removeSavedNewsArticle = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { newsId, id } = req.body;
    const targetNewsId = newsId || id;
    if (!isValidObjectId(targetNewsId)) throw ApiError.badRequest('Invalid newsId format');

    await Bookmark.deleteOne({ user: userId, news: targetNewsId });
    return sendSuccess(res, 'News removed from saved items', { newsId: targetNewsId, saved: false });
  } catch (error) {
    next(error);
  }
};

/**
 * 6. POST /api/v1/user/saved-news/list (List Saved News)
 */
export const getSavedNewsList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const page = Math.max(1, Number(req.body.page || 1));
    const limit = Math.max(1, Math.min(100, Number(req.body.limit || 20)));
    const skip = (page - 1) * limit;

    const [bookmarks, total] = await Promise.all([
      Bookmark.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'news',
          populate: [
            { path: 'category', select: 'name nameHindi slug' },
            { path: 'author', select: 'firstName lastName displayName avatar' },
          ],
        }),
      Bookmark.countDocuments({ user: userId }),
    ]);

    const newsItems = bookmarks.map((b) => b.news).filter(Boolean);
    return sendSuccess(res, 'Saved news list fetched successfully', {
      items: newsItems,
      page,
      limit,
      total,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 7. POST /api/v1/user/news/like (Like / Unlike)
 */
export const toggleNewsLike = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { newsId, action } = req.body;
    if (!isValidObjectId(newsId)) throw ApiError.badRequest('Invalid newsId format');

    const shouldLike = action === 'like' || action === true;

    if (shouldLike) {
      await NewsLike.findOneAndUpdate(
        { user: userId, news: newsId },
        { user: userId, news: newsId },
        { upsert: true }
      );
      await News.findByIdAndUpdate(newsId, { $inc: { likes: 1 } });
    } else {
      await NewsLike.deleteOne({ user: userId, news: newsId });
      await News.findByIdAndUpdate(newsId, { $inc: { likes: -1 } });
    }

    const totalLikes = await NewsLike.countDocuments({ news: newsId });

    return sendSuccess(res, shouldLike ? 'News liked successfully' : 'News unliked successfully', {
      newsId,
      liked: shouldLike,
      totalLikes,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 8. POST /api/v1/user/comments (Add Comment)
 */
export const addUserComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { newsId, comment, content } = req.body;
    const commentText = comment || content;
    if (!isValidObjectId(newsId)) throw ApiError.badRequest('Invalid newsId format');
    if (!commentText || !String(commentText).trim()) throw ApiError.badRequest('Comment text is required');

    const userDoc = await User.findById(userId);
    const newComment = await Comment.create({
      news: newsId,
      user: userId,
      userName: userDoc?.displayName || `${userDoc?.firstName || ''} ${userDoc?.lastName || ''}`.trim() || 'पाठक',
      userEmail: userDoc?.email,
      content: String(commentText).trim(),
      isApproved: true,
    });

    await News.findByIdAndUpdate(newsId, { $inc: { commentsCount: 1 } });

    return sendSuccess(res, 'Comment posted successfully', newComment);
  } catch (error) {
    next(error);
  }
};

/**
 * 9. POST /api/v1/user/comments/list (List My Comments)
 */
export const getMyCommentsList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const page = Math.max(1, Number(req.body.page || 1));
    const limit = Math.max(1, Math.min(100, Number(req.body.limit || 20)));
    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
      Comment.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('news', 'title slug category publishedAt'),
      Comment.countDocuments({ user: userId }),
    ]);

    return sendSuccess(res, 'My comments list fetched successfully', {
      items: comments,
      page,
      limit,
      total,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 10. DELETE /api/v1/user/comments (Delete Comment)
 */
export const deleteUserComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { commentId, id } = req.body;
    const targetId = commentId || id;
    if (!isValidObjectId(targetId)) throw ApiError.badRequest('Invalid commentId format');

    const comment = await Comment.findOne({ _id: targetId, user: userId });
    if (!comment) throw ApiError.notFound('Comment not found or permission denied');

    await Comment.deleteOne({ _id: targetId });
    await News.findByIdAndUpdate(comment.news, { $inc: { commentsCount: -1 } });

    return sendSuccess(res, 'Comment deleted successfully', { commentId: targetId });
  } catch (error) {
    next(error);
  }
};

/**
 * 11. POST /api/v1/user/history (Add Reading History)
 */
export const addReadingHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { newsId } = req.body;
    if (!isValidObjectId(newsId)) throw ApiError.badRequest('Invalid newsId format');

    const history = await ReadingHistory.findOneAndUpdate(
      { user: userId, news: newsId },
      { user: userId, news: newsId, readAt: new Date() },
      { upsert: true, new: true }
    );
    return sendSuccess(res, 'Reading history recorded', history);
  } catch (error) {
    next(error);
  }
};

/**
 * 12. POST /api/v1/user/history/list (Get History)
 */
export const getReadingHistoryList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const page = Math.max(1, Number(req.body.page || 1));
    const limit = Math.max(1, Math.min(100, Number(req.body.limit || 20)));
    const skip = (page - 1) * limit;

    const [historyDocs, total] = await Promise.all([
      ReadingHistory.find({ user: userId })
        .sort({ readAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'news',
          populate: [
            { path: 'category', select: 'name nameHindi slug' },
            { path: 'author', select: 'firstName lastName displayName avatar' },
          ],
        }),
      ReadingHistory.countDocuments({ user: userId }),
    ]);

    const items = historyDocs.map((h) => h.news).filter(Boolean);
    return sendSuccess(res, 'Reading history list fetched successfully', {
      items,
      page,
      limit,
      total,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 13. DELETE /api/v1/user/history (Clear History)
 */
export const clearReadingHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    await ReadingHistory.deleteMany({ user: userId });
    return sendSuccess(res, 'Reading history cleared successfully', { cleared: true });
  } catch (error) {
    next(error);
  }
};

/**
 * 14. POST /api/v1/user/follow (Follow Category / State / District / Reporter)
 */
export const followTarget = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { type, targetId } = req.body;
    if (!['category', 'state', 'district', 'reporter'].includes(type)) {
      throw ApiError.badRequest('Invalid follow type');
    }
    if (!isValidObjectId(targetId)) throw ApiError.badRequest('Invalid targetId format');

    const follow = await UserFollow.findOneAndUpdate(
      { user: userId, type, targetId },
      { user: userId, type, targetId },
      { upsert: true, new: true }
    );
    return sendSuccess(res, `Followed ${type} successfully`, follow);
  } catch (error) {
    next(error);
  }
};

/**
 * 15. POST /api/v1/user/unfollow (Unfollow)
 */
export const unfollowTarget = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { type, targetId } = req.body;
    if (!isValidObjectId(targetId)) throw ApiError.badRequest('Invalid targetId format');

    await UserFollow.deleteOne({ user: userId, type, targetId });
    return sendSuccess(res, `Unfollowed ${type} successfully`, { targetId, followed: false });
  } catch (error) {
    next(error);
  }
};

/**
 * 16. GET /api/v1/user/following (My Following List)
 */
export const getMyFollowingList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const follows = await UserFollow.find({ user: userId });

    const categoryIds = follows.filter((f) => f.type === 'category').map((f) => f.targetId);
    const stateIds = follows.filter((f) => f.type === 'state').map((f) => f.targetId);
    const districtIds = follows.filter((f) => f.type === 'district').map((f) => f.targetId);

    const [followedCategories, followedStates, followedDistricts, allCategories, allStates] = await Promise.all([
      Category.find({ _id: { $in: categoryIds } }).select('_id name nameHindi slug icon'),
      State.find({ _id: { $in: stateIds } }).select('_id name nameHindi slug code'),
      District.find({ _id: { $in: districtIds } }).select('_id name nameHindi slug'),
      Category.find({ parent: null, isActive: true }).sort({ order: 1, name: 1 }).select('_id name nameHindi slug icon'),
      State.find({ isActive: true }).sort({ name: 1 }).select('_id name nameHindi slug code'),
    ]);

    return sendSuccess(res, 'Following list fetched successfully', {
      categories: followedCategories,
      subCategories: [],
      states: followedStates,
      districts: followedDistricts,
      allCategories,
      allStates,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 17. POST /api/v1/user/notifications (Get Notifications)
 */
export const getUserNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const page = Math.max(1, Number(req.body.page || 1));
    const limit = Math.max(1, Math.min(100, Number(req.body.limit || 20)));
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      Notification.find({
        $or: [{ recipientUser: userId }, { recipientType: 'BROADCAST' }],
      })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Notification.countDocuments({
        $or: [{ recipientUser: userId }, { recipientType: 'BROADCAST' }],
      }),
    ]);

    return sendSuccess(res, 'User notifications fetched successfully', {
      items: notifications,
      page,
      limit,
      total,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 18. POST /api/v1/user/notifications/read (Mark Read)
 */
export const markNotificationsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { notificationIds } = req.body;
    if (Array.isArray(notificationIds) && notificationIds.length > 0) {
      await Notification.updateMany({ _id: { $in: notificationIds } }, { $set: { status: 'READ' } });
    }
    return sendSuccess(res, 'Notifications marked as read', { readCount: notificationIds?.length || 0 });
  } catch (error) {
    next(error);
  }
};

/**
 * 19. GET /api/v1/user/settings
 */
export const getUserSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    let settings = await UserSettings.findOne({ user: userId });
    if (!settings) {
      settings = await UserSettings.create({ user: userId });
    }
    return sendSuccess(res, 'User settings fetched successfully', settings);
  } catch (error) {
    next(error);
  }
};

/**
 * 20. PUT /api/v1/user/settings
 */
export const updateUserSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { pushNotification, breakingNewsNotification, language, darkMode } = req.body;

    const settings = await UserSettings.findOneAndUpdate(
      { user: userId },
      {
        user: userId,
        ...(pushNotification !== undefined && { pushNotification }),
        ...(breakingNewsNotification !== undefined && { breakingNewsNotification }),
        ...(language !== undefined && { language }),
        ...(darkMode !== undefined && { darkMode }),
      },
      { upsert: true, new: true }
    );
    return sendSuccess(res, 'User settings updated successfully', settings);
  } catch (error) {
    next(error);
  }
};

/**
 * 21. GET /api/v1/user/categories
 * Get all available categories with current user's checked selection
 */
export const getUserCategoryPreferences = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const [categories, settings] = await Promise.all([
      Category.find({ parent: null, isActive: true }).sort({ displayOrder: 1, name: 1 }),
      UserSettings.findOne({ user: userId }),
    ]);

    const selectedCategoryIds = settings?.selectedCategories || [];

    return sendSuccess(res, 'Category preferences fetched successfully', {
      categories: categories.map((cat) => ({
        _id: cat._id,
        name: cat.name,
        nameHindi: cat.nameHindi,
        slug: cat.slug,
        icon: cat.icon,
        isSelected: selectedCategoryIds.includes(String(cat._id)) || selectedCategoryIds.includes(cat.slug),
      })),
      selectedCategoryIds,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 22. POST /api/v1/user/category-preferences
 * Save selected category checkboxes for logged-in user
 */
export const updateUserCategoryPreferences = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { selectedCategories } = req.body;

    const categoriesArray = Array.isArray(selectedCategories) ? selectedCategories : [];

    const settings = await UserSettings.findOneAndUpdate(
      { user: userId },
      { user: userId, selectedCategories: categoriesArray },
      { upsert: true, new: true }
    );

    return sendSuccess(res, 'Category preferences saved successfully', settings);
  } catch (error) {
    next(error);
  }
};

/**
 * 23. GET & POST /api/v1/user/plans
 * Fetch subscription plans & current active plan for user
 */
export const getUserPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;

    // Fetch or create default plans if empty
    let plans = await Plan.find({ isActive: true }).sort({ price: 1 });
    if (plans.length === 0) {
      plans = await Plan.create([
        {
          name: 'Free Trial Plan',
          nameHindi: 'निःशुल्क ट्रायल (1 दिन)',
          price: 0,
          durationDays: 1,
          newsRequestLimit: 5,
          isAdFree: false,
          features: ['1 दिन निःशुल्क ट्रायल', '5 न्यूज़ पब्लिश रिक्वेस्ट', 'मानक न्यूज़ फीड'],
          isActive: true,
        },
        {
          name: '3 Month Silver Plan',
          nameHindi: '3 महीने एड-फ्री प्लैन',
          price: 199,
          durationDays: 90,
          newsRequestLimit: 50,
          isAdFree: true,
          features: ['100% विज्ञापन-मुक्त अनुभव (Ad-Free)', '50 न्यूज़ पब्लिश रिक्वेस्ट', 'प्रीमियम कंटेंट सपोर्ट', '3 महीने की वैधता'],
          isActive: true,
        },
        {
          name: '6 Month Gold Plan',
          nameHindi: '6 महीने गोल्ड एड-फ्री प्लैन',
          price: 399,
          durationDays: 180,
          newsRequestLimit: 200,
          isAdFree: true,
          features: ['100% विज्ञापन-मुक्त (Ad-Free)', '200 न्यूज़ पब्लिश रिक्वेस्ट', 'फास्ट न्यूज़ पब्लिशिंग', '6 महीने की वैधता'],
          isActive: true,
        },
        {
          name: '1 Year Premium VIP Plan',
          nameHindi: '1 वर्ष वीआईपी एड-फ्री प्लैन',
          price: 699,
          durationDays: 365,
          newsRequestLimit: 99999,
          isAdFree: true,
          features: ['अनलिमिटेड एड-फ्री अनुभव (No Ads)', 'असीमित न्यूज़ पब्लिश रिक्वेस्ट', 'VIP बैज & 24/7 सपोर्ट', '1 वर्ष की पूर्ण वैधता'],
          isActive: true,
        },
      ]);
    }

    // Active User Subscription
    const activeSub = await UserSubscription.findOne({
      user: userId,
      status: 'ACTIVE',
      endDate: { $gte: new Date() },
    }).populate('plan');

    // Count submitted news requests by user
    const submittedRequestsCount = await NewsRequest.countDocuments({ user: userId });

    return sendSuccess(res, 'Subscription plans fetched successfully', {
      plans,
      activeSubscription: activeSub || {
        plan: plans[0],
        status: 'FREE_TRIAL',
        newsRequestsUsed: submittedRequestsCount,
        newsRequestLimit: plans[0]?.newsRequestLimit || 5,
        isAdFree: false,
      },
      submittedRequestsCount,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 24. POST /api/v1/user/purchase-plan
 * Activate or buy subscription plan
 */
export const purchaseUserPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { planId } = req.body;

    const targetPlan = await Plan.findById(planId);
    if (!targetPlan) {
      throw ApiError.notFound('चुना गया प्लैन नहीं मिला!');
    }

    const startDate = new Date();
    const endDate = new Date(Date.now() + targetPlan.durationDays * 86400000);

    // Deactivate previous subscriptions
    await UserSubscription.updateMany({ user: userId }, { $set: { status: 'EXPIRED' } });

    const newSub = await UserSubscription.create({
      user: userId,
      plan: targetPlan._id,
      startDate,
      endDate,
      newsRequestsUsed: 0,
      status: 'ACTIVE',
    });

    return sendSuccess(res, 'प्लैन सफलतापूर्वक एक्टिवेट हो गया है!', {
      subscription: newSub,
      plan: targetPlan,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 25. POST /api/v1/user/news-request
 * Submit news article request (with 5 request limit check for free plan users!)
 */
export const submitUserNewsRequest = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { title, category, location, shortDescription, content, featuredImage } = req.body;

    if (!title || !content) {
      throw ApiError.badRequest('शीर्षक (Title) एवं विवरण (Content) अनिवार्य हैं!');
    }

    // Check active plan and limit
    const activeSub = await UserSubscription.findOne({
      user: userId,
      status: 'ACTIVE',
      endDate: { $gte: new Date() },
    }).populate<{ plan: any }>('plan');

    const requestLimit = activeSub?.plan?.newsRequestLimit !== undefined ? activeSub.plan.newsRequestLimit : 5;
    const requestsUsed = await NewsRequest.countDocuments({ user: userId });

    if (requestsUsed >= requestLimit) {
      throw ApiError.badRequest(
        `आपकी निःशुल्क ${requestLimit} न्यूज़ अनुरोध की सीमा समाप्त हो चुकी है। अधिक न्यूज़ पब्लिश करने के लिए कृपया नो एड्स प्लैन खरीदें!`
      );
    }

    const newReq = await NewsRequest.create({
      user: userId,
      title,
      category: category || 'General',
      location: location || 'General',
      shortDescription,
      content,
      featuredImage: featuredImage || 'https://picsum.photos/seed/jansamvad-user-news/800/600',
      status: 'PENDING',
    });

    return sendSuccess(res, 'आपकी न्यूज़ पब्लिश करने हेतु सफलतापूर्वक जमा कर दी गई है!', newReq);
  } catch (error) {
    next(error);
  }
};

/**
 * 26. GET & POST /api/v1/user/news-requests
 * Fetch list of news requests submitted by current user
 */
export const getUserNewsRequests = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const requests = await NewsRequest.find({ user: userId }).sort({ createdAt: -1 });

    const activeSub = await UserSubscription.findOne({
      user: userId,
      status: 'ACTIVE',
      endDate: { $gte: new Date() },
    }).populate<{ plan: any }>('plan');

    const requestLimit = activeSub?.plan?.newsRequestLimit !== undefined ? activeSub.plan.newsRequestLimit : 5;

    return sendSuccess(res, 'User news requests fetched successfully', {
      requests,
      requestsUsed: requests.length,
      requestLimit,
      remainingRequests: Math.max(0, requestLimit - requests.length),
    });
  } catch (error) {
    next(error);
  }
};
