import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { News, NewsStatus } from '../news/news.model';
import { Category } from '../categories/category.model';
import { State } from '../locations/state.model';
import { District } from '../locations/district.model';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';

// Helper to resolve category ID or slug
async function resolveCategoryId(categoryKey?: string | null): Promise<mongoose.Types.ObjectId | null> {
  if (!categoryKey) return null;
  if (mongoose.Types.ObjectId.isValid(categoryKey)) {
    return new mongoose.Types.ObjectId(categoryKey);
  }
  const cat = await Category.findOne({ slug: categoryKey.toLowerCase().trim() });
  return cat ? (cat._id as mongoose.Types.ObjectId) : null;
}

// Helper to resolve state ID, code, or slug
async function resolveStateId(stateKey?: string | null): Promise<mongoose.Types.ObjectId | string | null> {
  if (!stateKey) return null;
  if (mongoose.Types.ObjectId.isValid(stateKey)) {
    return new mongoose.Types.ObjectId(stateKey);
  }
  const st = await State.findOne({
    $or: [{ slug: stateKey.toLowerCase().trim() }, { code: stateKey.toUpperCase().trim() }, { name: new RegExp(`^${stateKey}$`, 'i') }],
  });
  return st ? (st._id as mongoose.Types.ObjectId) : stateKey;
}

// Helper to resolve district ID or slug
async function resolveDistrictId(districtKey?: string | null): Promise<mongoose.Types.ObjectId | string | null> {
  if (!districtKey) return null;
  if (mongoose.Types.ObjectId.isValid(districtKey)) {
    return new mongoose.Types.ObjectId(districtKey);
  }
  const dist = await District.findOne({
    $or: [{ slug: districtKey.toLowerCase().trim() }, { name: new RegExp(`^${districtKey}$`, 'i') }],
  });
  return dist ? (dist._id as mongoose.Types.ObjectId) : districtKey;
}

/**
 * 1. Mobile Home API
 * POST /api/v1/mobile/home
 */
export const getMobileHome = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, subCategory, state, district, limit = 20, page = 1 } = req.body || {};

    const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const skipNum = (Math.max(Number(page) || 1, 1) - 1) * limitNum;

    const baseFilter: Record<string, unknown> = { status: NewsStatus.PUBLISHED };

    const catId = await resolveCategoryId(category);
    if (catId) baseFilter.category = catId;

    const subCatId = await resolveCategoryId(subCategory);
    if (subCatId) baseFilter.subCategory = subCatId;

    const stId = await resolveStateId(state);
    if (stId) baseFilter.state = stId;

    const distId = await resolveDistrictId(district);
    if (distId) baseFilter.district = distId;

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
      stateNews,
      categoryNews,
    ] = await Promise.all([
      News.find({ ...baseFilter, isBreaking: true }).sort({ publishedAt: -1 }).limit(10).populate(populateOptions),
      News.find({ ...baseFilter, isFeatured: true }).sort({ publishedAt: -1 }).limit(10).populate(populateOptions),
      News.find(baseFilter).sort({ publishedAt: -1 }).skip(skipNum).limit(limitNum).populate(populateOptions),
      News.find(baseFilter).sort({ views: -1, shares: -1 }).limit(10).populate(populateOptions),
      News.find(baseFilter).sort({ views: -1 }).limit(10).populate(populateOptions),
      News.find({ status: NewsStatus.PUBLISHED, ...(stId ? { state: stId } : { state: { $ne: null } }) })
        .sort({ publishedAt: -1 })
        .limit(10)
        .populate(populateOptions),
      News.find({ status: NewsStatus.PUBLISHED, ...(catId ? { category: catId } : {}) })
        .sort({ publishedAt: -1 })
        .limit(10)
        .populate(populateOptions),
    ]);

    return sendSuccess(res, 'Mobile home feed retrieved successfully', {
      breakingNews,
      featuredNews,
      latestNews,
      trendingNews,
      popularNews,
      stateNews,
      categoryNews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. Mobile Category API
 * GET /api/v1/mobile/categories
 */
export const getMobileCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parentCategories = await Category.find({ parent: null, isActive: true }).sort({ order: 1, name: 1 });

    const result = await Promise.all(
      parentCategories.map(async (cat) => {
        const subCategories = await Category.find({ parent: cat._id, isActive: true }).sort({ order: 1, name: 1 }).select('_id name nameHindi slug icon');
        return {
          _id: cat._id,
          name: cat.name,
          nameHindi: cat.nameHindi || cat.name,
          slug: cat.slug,
          icon: cat.icon || '📰',
          subCategories: subCategories.map((sub) => ({
            _id: sub._id,
            name: sub.name,
            nameHindi: sub.nameHindi || sub.name,
            slug: sub.slug,
          })),
        };
      }),
    );

    return sendSuccess(res, 'Categories retrieved successfully', result);
  } catch (error) {
    next(error);
  }
};

/**
 * 3. State API
 * GET /api/v1/mobile/states
 */
export const getMobileStates = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const states = await State.find({ isActive: true }).sort({ name: 1 }).select('_id name nameHindi code slug');

    const data = states.map((st) => ({
      _id: st.code || st._id,
      name: st.name,
      nameHindi: st.nameHindi || st.name,
      slug: st.slug,
    }));

    return sendSuccess(res, 'States retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};

/**
 * 4. State -> District API
 * POST /api/v1/mobile/state/districts
 */
export const getMobileStateDistricts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { state } = req.body || {};
    if (!state) throw ApiError.badRequest('State param is required in request body');

    const stId = await resolveStateId(state);
    if (!stId) return sendSuccess(res, 'Districts retrieved successfully', []);

    let stateObjectId = stId;
    if (typeof stId === 'string') {
      const foundState = await State.findOne({
        $or: [{ slug: stId.toLowerCase() }, { code: stId.toUpperCase() }, { name: new RegExp(`^${stId}$`, 'i') }],
      });
      if (!foundState) return sendSuccess(res, 'Districts retrieved successfully', []);
      stateObjectId = foundState._id;
    }

    const districts = await District.find({ state: stateObjectId, isActive: true }).sort({ name: 1 }).select('_id name nameHindi slug');

    const data = districts.map((d) => ({
      _id: d._id,
      name: d.name,
      nameHindi: d.nameHindi || d.name,
      slug: d.slug,
    }));

    return sendSuccess(res, 'Districts retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};

/**
 * 5. Category -> SubCategory API
 * POST /api/v1/mobile/category/subcategories
 */
export const getMobileSubCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category } = req.body || {};
    if (!category) throw ApiError.badRequest('Category param is required in request body');

    const catId = await resolveCategoryId(category);
    if (!catId) return sendSuccess(res, 'SubCategories retrieved successfully', []);

    const subCats = await Category.find({ parent: catId, isActive: true }).sort({ order: 1, name: 1 }).select('_id name nameHindi slug');

    const data = subCats.map((sc) => ({
      _id: sc._id,
      name: sc.name,
      nameHindi: sc.nameHindi || sc.name,
      slug: sc.slug,
    }));

    return sendSuccess(res, 'SubCategories retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};

/**
 * 6. Main Filter API
 * POST /api/v1/mobile/news/filter
 */
export const filterMobileNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, subCategory, state, district, limit = 20, page = 1 } = req.body || {};

    const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const skipNum = (Math.max(Number(page) || 1, 1) - 1) * limitNum;

    const filter: Record<string, unknown> = { status: NewsStatus.PUBLISHED };

    const catId = await resolveCategoryId(category);
    if (catId) filter.category = catId;

    const subCatId = await resolveCategoryId(subCategory);
    if (subCatId) filter.subCategory = subCatId;

    const stId = await resolveStateId(state);
    if (stId) filter.state = stId;

    const distId = await resolveDistrictId(district);
    if (distId) filter.district = distId;

    const [docs, total] = await Promise.all([
      News.find(filter)
        .sort({ publishedAt: -1 })
        .skip(skipNum)
        .limit(limitNum)
        .populate('category', 'name nameHindi slug icon')
        .populate('subCategory', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName avatar'),
      News.countDocuments(filter),
    ]);

    return sendSuccess(res, 'Filtered news retrieved successfully', {
      total,
      page: Number(page) || 1,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
      news: docs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 7. Search API
 * POST /api/v1/mobile/search
 */
export const searchMobileNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { search, category, state, limit = 20, page = 1 } = req.body || {};

    const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const skipNum = (Math.max(Number(page) || 1, 1) - 1) * limitNum;

    const filter: Record<string, unknown> = { status: NewsStatus.PUBLISHED };

    if (search && String(search).trim().length > 0) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ title: regex }, { shortDescription: regex }, { content: regex }, { excerpt: regex }];
    }

    const catId = await resolveCategoryId(category);
    if (catId) filter.category = catId;

    const stId = await resolveStateId(state);
    if (stId) filter.state = stId;

    const [docs, total] = await Promise.all([
      News.find(filter)
        .sort({ publishedAt: -1 })
        .skip(skipNum)
        .limit(limitNum)
        .populate('category', 'name nameHindi slug icon')
        .populate('subCategory', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName avatar'),
      News.countDocuments(filter),
    ]);

    return sendSuccess(res, 'Search results retrieved successfully', {
      total,
      page: Number(page) || 1,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
      news: docs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 8. News Detail API
 * POST /api/v1/mobile/news/detail
 */
export const getMobileNewsDetail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { newsId, slug } = req.body || {};

    if (!newsId && !slug) {
      throw ApiError.badRequest('Either newsId or slug must be provided in body');
    }

    const filter: Record<string, unknown> = { status: NewsStatus.PUBLISHED };
    if (newsId && mongoose.Types.ObjectId.isValid(newsId)) {
      filter._id = newsId;
    } else if (slug) {
      filter.slug = String(slug).toLowerCase().trim();
    } else if (newsId) {
      filter.slug = String(newsId).toLowerCase().trim();
    }

    const news = await News.findOne(filter)
      .populate('category', 'name nameHindi slug icon')
      .populate('subCategory', 'name nameHindi slug')
      .populate('author', 'firstName lastName displayName avatar bio');

    if (!news) throw ApiError.notFound('News article not found or not published');

    // Increment views asynchronously
    News.updateOne({ _id: news._id }, { $inc: { views: 1 } }).exec();

    const data = {
      _id: news._id,
      title: news.title,
      slug: news.slug,
      shortDescription: news.shortDescription || news.excerpt || '',
      description: news.shortDescription || news.excerpt || '',
      content: news.content,
      featuredImage: news.featuredImage || news.image || news.imageUrl || '',
      category: news.category ? { name: (news.category as any).name, slug: (news.category as any).slug } : null,
      subCategory: news.subCategory ? { name: (news.subCategory as any).name, slug: (news.subCategory as any).slug } : null,
      state: news.state ? { name: typeof news.state === 'string' ? news.state : news.state.name || '' } : null,
      author: news.author ? { name: (news.author as any).displayName || `${(news.author as any).firstName || ''} ${(news.author as any).lastName || ''}`.trim() || 'Jansanvad Reporter' } : { name: 'Jansanvad Reporter' },
      publishedAt: news.publishedAt || news.createdAt,
      views: news.views + 1,
      isBreaking: news.isBreaking,
      isFeatured: news.isFeatured,
      seoTitle: news.seoTitle || news.title,
      seoDescription: news.seoDescription || news.shortDescription,
    };

    return sendSuccess(res, 'News detail retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};

/**
 * 9. Related News API
 * POST /api/v1/mobile/news/related
 */
export const getMobileRelatedNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { newsId, category, subCategory, limit = 10 } = req.body || {};

    const filter: Record<string, unknown> = { status: NewsStatus.PUBLISHED };

    if (newsId && mongoose.Types.ObjectId.isValid(newsId)) {
      filter._id = { $ne: new mongoose.Types.ObjectId(newsId) };
    }

    const catId = await resolveCategoryId(category);
    if (catId) filter.category = catId;

    const subCatId = await resolveCategoryId(subCategory);
    if (subCatId) filter.subCategory = subCatId;

    const docs = await News.find(filter)
      .sort({ publishedAt: -1 })
      .limit(Number(limit) || 10)
      .populate('category', 'name nameHindi slug')
      .populate('subCategory', 'name nameHindi slug')
      .populate('author', 'firstName lastName displayName');

    return sendSuccess(res, 'Related news retrieved successfully', docs);
  } catch (error) {
    next(error);
  }
};
