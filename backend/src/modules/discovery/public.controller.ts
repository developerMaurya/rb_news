import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Category } from '../categories/category.model';
import { State } from '../locations/state.model';
import { District } from '../locations/district.model';
import { News, NewsStatus } from '../news/news.model';
import { HomeAggregatorService } from './home.service';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';

const isValidObjectId = (id: string) => mongoose.Types.ObjectId.isValid(id);

/**
 * 1. GET /api/v1/public/categories
 * Returns all active categories with embedded subCategories array.
 */
export const getPublicCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parentCategories = await Category.find({ parent: null, isActive: true })
      .sort({ displayOrder: 1, order: 1, name: 1 })
      .select('_id name nameHindi slug icon order displayOrder');

    const parentIds = parentCategories.map((c) => c._id);
    const subCategories = await Category.find({ parent: { $in: parentIds }, isActive: true })
      .sort({ displayOrder: 1, order: 1, name: 1 })
      .select('_id parent name nameHindi slug icon order displayOrder');

    const data = parentCategories.map((cat) => {
      const catObj = cat.toObject();
      const subs = subCategories
        .filter((sub) => sub.parent && sub.parent.toString() === cat._id.toString())
        .map((sub) => ({
          _id: sub._id,
          name: sub.name,
          nameHindi: sub.nameHindi || sub.name,
          slug: sub.slug,
          icon: sub.icon,
        }));

      return {
        _id: catObj._id,
        name: catObj.name,
        nameHindi: catObj.nameHindi || catObj.name,
        slug: catObj.slug,
        icon: catObj.icon || '📰',
        subCategories: subs,
      };
    });

    return sendSuccess(res, 'Categories fetched successfully', data);
  } catch (error) {
    next(error);
  }
};

/**
 * 2. GET /api/v1/public/states
 * Returns all active states with embedded districts array.
 */
export const getPublicStates = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const states = await State.find({ isActive: true })
      .sort({ name: 1 })
      .select('_id name nameHindi slug code');

    const stateIds = states.map((s) => s._id);
    const districts = await District.find({ state: { $in: stateIds }, isActive: true })
      .sort({ name: 1 })
      .select('_id state name nameHindi slug code');

    const data = states.map((st) => {
      const stObj = st.toObject();
      const dists = districts
        .filter((d) => d.state && d.state.toString() === st._id.toString())
        .map((d) => ({
          _id: d._id,
          name: d.name,
          nameHindi: d.nameHindi || d.name,
          slug: d.slug,
          code: d.code,
        }));

      return {
        _id: stObj._id,
        name: stObj.name,
        nameHindi: stObj.nameHindi || stObj.name,
        slug: stObj.slug,
        code: stObj.code,
        districts: dists,
      };
    });

    return sendSuccess(res, 'States fetched successfully', data);
  } catch (error) {
    next(error);
  }
};

/**
 * 3. POST /api/v1/public/home
 * Unified aggregator and filter engine.
 */
export const handlePublicHome = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const filter = req.body.filter || {};
    const pagination = req.body.pagination || {};

    const page = Math.max(1, parseInt(String(pagination.page || req.query.page || 1), 10));
    const limit = Math.max(1, Math.min(100, parseInt(String(pagination.limit || req.query.limit || 20), 10)));

    const { category, subCategory, state, district, type, newsId, slug } = filter;

    // CASE A: No single article requested -> Return home layout aggregation (with optional filters: date, category, state, district)
    if (!newsId && !slug) {
      const homeAggregated = await HomeAggregatorService.getHomepageData({ page, limit, ...filter });

      const categorySectionsFormatted = (homeAggregated.categorySections || []).map((sec: any) => ({
        category: {
          _id: sec.category?._id,
          name: sec.category?.name,
          nameHindi: sec.category?.nameHindi || sec.category?.name,
          slug: sec.category?.slug,
        },
        news: sec.items || [],
      }));

      // Format stateSections
      const latestItems = homeAggregated.latestNews || [];
      const stateMap: Record<string, { state: any; news: any[] }> = {};
      latestItems.forEach((item: any) => {
        if (item.state && typeof item.state === 'object' && item.state.slug) {
          const stSlug = item.state.slug;
          if (!stateMap[stSlug]) {
            stateMap[stSlug] = {
              state: {
                _id: item.state._id || stSlug,
                name: item.state.name || 'Uttar Pradesh',
                nameHindi: item.state.nameHindi || item.state.name || 'उत्तर प्रदेश',
                slug: stSlug,
              },
              news: [],
            };
          }
          if (stateMap[stSlug].news.length < 6) {
            stateMap[stSlug].news.push(item);
          }
        }
      });

      const stateSections = Object.values(stateMap);

      const isFilterActive = Boolean(
        filter.category || filter.subCategory || filter.state || filter.district || filter.search || filter.date || filter.startDate
      );

      return sendSuccess(res, 'Home data fetched successfully', {
        breakingNews: homeAggregated.breakingNews || [],
        heroNews: homeAggregated.heroNews || (isFilterActive ? [] : homeAggregated.latestNews.slice(0, 5)),
        mainNews: homeAggregated.heroNews || (isFilterActive ? [] : homeAggregated.latestNews.slice(0, 4)),
        featuredNews: homeAggregated.heroNews || [],
        trendingNews: homeAggregated.trendingNews || [],
        latestNews: homeAggregated.latestNews || [],
        categorySections: categorySectionsFormatted,
        stateSections: stateSections.length > 0 ? stateSections : (isFilterActive ? [] : [
          {
            state: { _id: 'up', name: 'Uttar Pradesh', nameHindi: 'उत्तर प्रदेश', slug: 'uttar-pradesh' },
            news: homeAggregated.latestNews.slice(0, 5),
          }
        ]),
        schemes: homeAggregated.schemes || [],
      });
    }

    // CASE B: Single article detail requested via newsId or slug
    if (newsId || slug) {
      const targetQuery = newsId ? { _id: newsId } : { slug };
      const articleDoc = await News.findOne({
        ...targetQuery,
        status: { $in: [NewsStatus.PUBLISHED, NewsStatus.APPROVED] },
      })
        .populate('category', 'name nameHindi slug icon')
        .populate('subCategory', 'name nameHindi slug')
        .populate('state', 'name nameHindi slug code')
        .populate('district', 'name nameHindi slug code')
        .populate('author', 'firstName lastName displayName avatar');

      if (!articleDoc) throw ApiError.notFound('News article not found');

      return sendSuccess(res, 'News detail fetched successfully', articleDoc);
    }

    // CASE C: Filtered News Query (category, subCategory, state, district, or type)
    const andConditions: any[] = [
      { status: { $in: [NewsStatus.PUBLISHED, NewsStatus.APPROVED] } },
    ];

    let isTrendingCategory = false;
    let isBreakingCategory = false;

    if (category) {
      const catLower = String(category).trim().toLowerCase();
      if (['trending-news', 'trending', 'traending-news'].includes(catLower)) {
        isTrendingCategory = true;
      } else if (['breaking-news', 'breaking'].includes(catLower)) {
        isBreakingCategory = true;
      } else {
        const catDoc = await Category.findOne({
          $or: [{ slug: category }, { name: new RegExp(`^${category}$`, 'i') }, { nameHindi: category }],
        });
        const catConditions: any[] = [{ category: category }, { category: new RegExp(`^${category}$`, 'i') }];
        if (catDoc) {
          catConditions.push(
            { category: catDoc._id },
            { category: catDoc.slug },
            { category: catDoc.name }
          );
          if (catDoc.nameHindi) catConditions.push({ category: catDoc.nameHindi });

          // IF NO SPECIFIC SUBCATEGORY CLICKED: INCLUDE ALL CHILD SUBCATEGORIES UNDER MAIN CATEGORY!
          if (!subCategory) {
            const childSubCats = await Category.find({ parent: catDoc._id });
            childSubCats.forEach((child) => {
              catConditions.push(
                { category: child._id },
                { category: child.slug },
                { category: child.name },
                { subCategory: child._id },
                { subCategory: child.slug },
                { subCategory: child.name }
              );
              if (child.nameHindi) {
                catConditions.push({ category: child.nameHindi }, { subCategory: child.nameHindi });
              }
            });
          }
        } else {
          // Check if category input is actually a State slug or name
          const stDoc = await State.findOne({
            $or: [{ slug: category }, { code: category.toUpperCase() }, { name: new RegExp(`^${category}$`, 'i') }],
          });
          if (stDoc) {
            catConditions.push({ state: stDoc._id }, { state: stDoc.slug });
          }
        }
        andConditions.push({ $or: catConditions });
      }
    }

    if (subCategory) {
      const subDoc = await Category.findOne({
        $or: [{ slug: subCategory }, { name: new RegExp(`^${subCategory}$`, 'i') }, { nameHindi: subCategory }],
      });
      const subConditions: any[] = [
        { subCategory: subCategory },
        { subCategory: new RegExp(`^${subCategory}$`, 'i') },
        { category: subCategory },
        { category: new RegExp(`^${subCategory}$`, 'i') },
      ];
      if (subDoc) {
        subConditions.push(
          { subCategory: subDoc._id },
          { subCategory: subDoc.slug },
          { subCategory: subDoc.name },
          { category: subDoc._id },
          { category: subDoc.slug }
        );
        if (subDoc.nameHindi) {
          subConditions.push({ subCategory: subDoc.nameHindi }, { category: subDoc.nameHindi });
        }
      }
      andConditions.push({ $or: subConditions });
    }

    if (state) {
      const stDoc = await State.findOne({
        $or: [{ slug: state }, { code: state.toUpperCase() }, { name: new RegExp(`^${state}$`, 'i') }],
      });
      const stConditions: any[] = [{ state: state }, { state: new RegExp(`^${state}$`, 'i') }];
      if (stDoc) {
        stConditions.push({ state: stDoc._id }, { state: stDoc.slug });
      }
      andConditions.push({ $or: stConditions });
    }

    if (district) {
      const distDoc = await District.findOne({
        $or: [{ slug: district }, { code: district.toUpperCase() }, { name: new RegExp(`^${district}$`, 'i') }],
      });
      const distConditions: any[] = [{ district: district }, { district: new RegExp(`^${district}$`, 'i') }];
      if (distDoc) {
        distConditions.push({ district: distDoc._id }, { district: distDoc.slug });
      }
      andConditions.push({ $or: distConditions });
    }

    if (type) {
      const typeLower = String(type).toLowerCase();
      if (typeLower === 'breaking') isBreakingCategory = true;
      if (typeLower === 'trending') isTrendingCategory = true;
      if (typeLower === 'featured' || typeLower === 'main') andConditions.push({ isFeatured: true });
    }

    if (isBreakingCategory) {
      andConditions.push({ isBreaking: true });
    }

    const mongoFilter = { $and: andConditions };

    let sortOption: Record<string, 1 | -1> = { publishedAt: -1, createdAt: -1 };
    if (isTrendingCategory) {
      sortOption = { views: -1, publishedAt: -1 };
    }

    const skip = (page - 1) * limit;
    let [newsDocs, total] = await Promise.all([
      News.find(mongoFilter)
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .populate('category', 'name nameHindi slug icon')
        .populate('subCategory', 'name nameHindi slug')
        .populate('state', 'name nameHindi slug code')
        .populate('district', 'name nameHindi slug code')
        .populate('author', 'firstName lastName displayName avatar'),
      News.countDocuments(mongoFilter),
    ]);

    let formattedNews = newsDocs.map(HomeAggregatorService.formatNewsItem);
    let finalTotal = total;

    // Fallback: If 0 matching news items found, fetch latest published news so UI always displays items
    if (formattedNews.length === 0) {
      const fallbackDocs = await News.find({
        status: { $in: [NewsStatus.PUBLISHED, NewsStatus.APPROVED] },
      })
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('category', 'name nameHindi slug icon')
        .populate('subCategory', 'name nameHindi slug')
        .populate('state', 'name nameHindi slug code')
        .populate('district', 'name nameHindi slug code')
        .populate('author', 'firstName lastName displayName avatar');

      formattedNews = fallbackDocs.map(HomeAggregatorService.formatNewsItem);
      finalTotal = formattedNews.length;
    }

    const totalPages = limit > 0 ? Math.ceil(finalTotal / limit) : 1;

    return sendSuccess(res, 'Filtered news fetched successfully', {
      filter,
      news: formattedNews,
      latestNews: formattedNews,
      data: formattedNews,
      pagination: {
        page,
        limit,
        total: finalTotal,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 4. GET /api/v1/public/news/:slug & POST /api/v1/public/news-detail
 * Dedicated public endpoint to fetch single news article details by SLUG or ID.
 */
export const getPublicNewsBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const paramInput = req.params.slug || req.params.id || req.body.slug || req.body.newsId || req.body.id || req.query.slug || req.query.id;

    if (!paramInput) {
      throw ApiError.badRequest('News slug or newsId is required');
    }

    const cleanInput = String(paramInput).trim();
    const queryFilter = isValidObjectId(cleanInput)
      ? { _id: cleanInput, status: { $in: [NewsStatus.PUBLISHED, NewsStatus.APPROVED] } }
      : { slug: cleanInput, status: { $in: [NewsStatus.PUBLISHED, NewsStatus.APPROVED] } };

    const articleDoc = await News.findOne(queryFilter)
      .populate('category', 'name nameHindi slug icon')
      .populate('subCategory', 'name nameHindi slug')
      .populate('state', 'name nameHindi slug code')
      .populate('district', 'name nameHindi slug code')
      .populate('tags', 'name slug')
      .populate('author', 'firstName lastName displayName avatar role')
      .populate('featuredImage', 'url deliveryUrl thumbnailUrl originalFileName mimeType');

    if (!articleDoc) {
      throw ApiError.notFound('News article not found');
    }

    // Increment View Count asynchronously
    News.updateOne({ _id: articleDoc._id }, { $inc: { views: 1 } }).catch(() => {});

    // Format Main Article
    const formattedArticle = HomeAggregatorService.formatNewsItem(articleDoc);

    // Fetch 4 Related Articles from same category
    let relatedNews: any[] = [];
    if (articleDoc.category) {
      const catId = typeof articleDoc.category === 'object' ? articleDoc.category._id : articleDoc.category;
      const relatedDocs = await News.find({
        _id: { $ne: articleDoc._id },
        category: catId,
        status: { $in: [NewsStatus.PUBLISHED, NewsStatus.APPROVED] },
      })
        .sort({ publishedAt: -1 })
        .limit(4)
        .populate('category', 'name nameHindi slug icon')
        .populate('state', 'name nameHindi slug code')
        .populate('district', 'name nameHindi slug code')
        .populate('author', 'firstName lastName displayName avatar');

      relatedNews = relatedDocs.map(HomeAggregatorService.formatNewsItem);
    }

    return sendSuccess(res, 'News article detail fetched successfully', {
      article: formattedArticle,
      news: formattedArticle,
      data: formattedArticle,
      relatedNews,
    });
  } catch (error) {
    next(error);
  }
};
