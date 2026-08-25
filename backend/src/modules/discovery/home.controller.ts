import { Request, Response, NextFunction } from 'express';
import { News, NewsStatus } from '../news/news.model';
import { Category } from '../categories/category.model';
import { Video } from '../media/video.model';
import { Gallery } from '../media/gallery.model';
import { Tag } from '../tags/tag.model';
import { User } from '../users/user.model';
import { sendSuccess } from '../../common/utils/response';

/**
 * Web Home Aggregated API
 * GET /api/v1/home
 * Returns curated high-performance aggregated response for Web Frontend rendering.
 */
export const getHomepageData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const populateOptions = [
      { path: 'category', select: 'name nameHindi slug icon' },
      { path: 'subCategory', select: 'name nameHindi slug' },
      { path: 'author', select: 'firstName lastName displayName avatar' },
    ];

    const [
      breakingNews,
      featuredNews,
      latestNews,
      trendingNews,
      popularNews,
      topStories,
      parentCategories,
      subCategories,
      videos,
      photos,
      tags,
      authors,
    ] = await Promise.all([
      News.find({ status: NewsStatus.PUBLISHED, isBreaking: true }).sort({ publishedAt: -1 }).limit(10).populate(populateOptions),
      News.find({ status: NewsStatus.PUBLISHED, isFeatured: true }).sort({ publishedAt: -1 }).limit(10).populate(populateOptions),
      News.find({ status: NewsStatus.PUBLISHED }).sort({ publishedAt: -1 }).limit(15).populate(populateOptions),
      News.find({ status: NewsStatus.PUBLISHED }).sort({ views: -1, shares: -1 }).limit(10).populate(populateOptions),
      News.find({ status: NewsStatus.PUBLISHED }).sort({ views: -1 }).limit(10).populate(populateOptions),
      News.find({ status: NewsStatus.PUBLISHED, isFeatured: true }).sort({ views: -1, publishedAt: -1 }).limit(5).populate(populateOptions),
      Category.find({ parent: null, isActive: true }).sort({ order: 1, name: 1 }).select('_id name nameHindi slug icon'),
      Category.find({ parent: { $ne: null }, isActive: true }).sort({ order: 1, name: 1 }).select('_id parent name nameHindi slug'),
      Video.find({ status: 'PUBLISHED' }).sort({ createdAt: -1 }).limit(6).populate('media').populate('author', 'firstName lastName displayName'),
      Gallery.find({ status: 'PUBLISHED' }).sort({ createdAt: -1 }).limit(6).populate('coverMedia').populate('author', 'firstName lastName displayName'),
      Tag.find().sort({ name: 1 }).limit(20).select('_id name nameHindi slug'),
      User.find({ isReporter: true, isActive: true }).select('_id firstName lastName displayName avatar bio').limit(10),
    ]);

    return sendSuccess(res, 'Web home aggregated payload retrieved successfully', {
      breakingNews,
      featuredNews,
      latestNews,
      trendingNews,
      popularNews,
      topStories,
      categories: parentCategories,
      subCategories,
      videos,
      photos,
      tags,
      authors,
    });
  } catch (error) {
    next(error);
  }
};
