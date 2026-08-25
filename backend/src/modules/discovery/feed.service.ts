import { News, NewsStatus } from '../news/news.model';
import { Category } from '../categories/category.model';
import { State } from '../locations/state.model';
import { District } from '../locations/district.model';
import { Tehsil } from '../locations/tehsil.model';
import { ApiError } from '../../common/errors/apiError';
import { slugifyString } from '../../common/utils/slug';

export interface FeedQueryOptions {
  page?: number;
  limit?: number;
  category?: string;
  state?: string;
  district?: string;
  tehsil?: string;
  tag?: string;
}

export class FeedService {
  /**
   * Retrieves latest published news.
   */
  public static async getLatest(options: FeedQueryOptions) {
    const { page = 1, limit = 20, category, state, district, tehsil, tag } = options;
    const skip = (page - 1) * limit;
    const now = new Date();

    const filter: Record<string, unknown> = {
      status: NewsStatus.PUBLISHED,
      publishedAt: { $lte: now },
    };

    if (category) filter.category = category;
    if (state) filter.state = state;
    if (district) filter.district = district;
    if (tehsil) filter.tehsil = tehsil;
    if (tag) filter.tags = tag;

    const [newsDocs, total] = await Promise.all([
      News.find(filter)
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('category', 'name nameHindi slug')
        .populate('tags', 'name slug')
        .populate('author', 'firstName lastName displayName avatar')
        .populate('state', 'name code')
        .populate('district', 'name code'),
      News.countDocuments(filter),
    ]);

    return { news: newsDocs, total };
  }

  /**
   * Retrieves featured published news.
   */
  public static async getFeatured(options: FeedQueryOptions) {
    const { page = 1, limit = 10, category, state, district } = options;
    const skip = (page - 1) * limit;
    const now = new Date();

    const filter: Record<string, unknown> = {
      status: NewsStatus.PUBLISHED,
      isFeatured: true,
      publishedAt: { $lte: now },
    };

    if (category) filter.category = category;
    if (state) filter.state = state;
    if (district) filter.district = district;

    const [newsDocs, total] = await Promise.all([
      News.find(filter)
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('category', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName avatar'),
      News.countDocuments(filter),
    ]);

    return { news: newsDocs, total };
  }

  /**
   * Retrieves category news feed by category slug.
   */
  public static async getCategoryFeed(categorySlug: string, options: FeedQueryOptions) {
    const cleanSlug = slugifyString(categorySlug);
    const categoryDoc = await Category.findOne({ slug: cleanSlug });
    if (!categoryDoc) throw ApiError.notFound('Category not found');

    const feedResult = await this.getLatest({
      ...options,
      category: categoryDoc._id.toString(),
    });

    return {
      category: categoryDoc,
      news: feedResult.news,
      total: feedResult.total,
    };
  }

  /**
   * Retrieves State news feed by state slug.
   */
  public static async getStateFeed(stateSlug: string, options: FeedQueryOptions) {
    const cleanSlug = slugifyString(stateSlug);
    const stateDoc = await State.findOne({ slug: cleanSlug });
    if (!stateDoc) throw ApiError.notFound('State location not found');

    const feedResult = await this.getLatest({
      ...options,
      state: stateDoc._id.toString(),
    });

    return {
      state: stateDoc,
      news: feedResult.news,
      total: feedResult.total,
    };
  }

  /**
   * Retrieves District news feed by district slug.
   */
  public static async getDistrictFeed(districtSlug: string, options: FeedQueryOptions) {
    const cleanSlug = slugifyString(districtSlug);
    const districtDoc = await District.findOne({ slug: cleanSlug }).populate('state', 'name code');
    if (!districtDoc) throw ApiError.notFound('District location not found');

    const feedResult = await this.getLatest({
      ...options,
      district: districtDoc._id.toString(),
    });

    return {
      district: districtDoc,
      news: feedResult.news,
      total: feedResult.total,
    };
  }

  /**
   * Retrieves Tehsil news feed by tehsil slug.
   */
  public static async getTehsilFeed(tehsilSlug: string, options: FeedQueryOptions) {
    const cleanSlug = slugifyString(tehsilSlug);
    const tehsilDoc = await Tehsil.findOne({ slug: cleanSlug }).populate('district', 'name code');
    if (!tehsilDoc) throw ApiError.notFound('Tehsil location not found');

    const feedResult = await this.getLatest({
      ...options,
      tehsil: tehsilDoc._id.toString(),
    });

    return {
      tehsil: tehsilDoc,
      news: feedResult.news,
      total: feedResult.total,
    };
  }

  /**
   * Retrieves related published news for a given article.
   */
  public static async getRelatedNews(newsId: string, limit = 6) {
    const currentNews = await News.findById(newsId);
    if (!currentNews) throw ApiError.notFound('News article not found');

    const now = new Date();
    const filter: Record<string, unknown> = {
      _id: { $ne: currentNews._id },
      status: NewsStatus.PUBLISHED,
      publishedAt: { $lte: now },
      $or: [
        { category: currentNews.category },
        { tags: { $in: currentNews.tags || [] } },
        ...(currentNews.district ? [{ district: currentNews.district }] : []),
      ],
    };

    const related = await News.find(filter)
      .sort({ publishedAt: -1 })
      .limit(limit)
      .populate('category', 'name nameHindi slug')
      .populate('author', 'firstName lastName displayName avatar');

    return related;
  }
}
