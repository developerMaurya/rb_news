import mongoose from 'mongoose';
import { News, NewsStatus } from '../news/news.model';
import { BreakingNews, BreakingNewsStatus } from '../special-content/breakingNews.model';
import { Video } from '../media/video.model';
import { Gallery } from '../media/gallery.model';
import { LiveBlog, LiveBlogStatus } from '../special-content/liveBlog.model';
import { Job, JobStatus } from '../other-content/job.model';
import { GovernmentScheme, SchemeStatus } from '../other-content/scheme.model';
import { Horoscope } from '../other-content/horoscope.model';
import { WeatherService } from '../../common/services/weather.service';
import { PlatformSettings } from '../system/platformSettings.model';
import { Category } from '../categories/category.model';
import { State } from '../locations/state.model';
import { District } from '../locations/district.model';
import { Tag } from '../tags/tag.model';
import { isValidObjectId } from '../../common/utils/sanitize';
import { slugifyString } from '../../common/utils/slug';
import { ApiError } from '../../common/errors/apiError';
import { parseFlexibleDate } from '../../common/utils/date';
import {
  buildPaginationOptions,
  buildDateRangeFilter,
  buildSearchFilter,
} from '../../common/utils/filter';

export interface HomepageQueryParams {
  category?: string;
  categoryId?: string;
  categorySlug?: string;
  subCategory?: string | string[];
  subCategoryId?: string | string[];
  subCategorySlug?: string | string[];
  subCategories?: string | string[];
  state?: string;
  stateId?: string;
  stateSlug?: string;
  district?: string;
  districtId?: string;
  districtSlug?: string;
  search?: string;
  searchKeyword?: string;
  q?: string;
  startDate?: string;
  endDate?: string;
  date?: string;
  page?: number | string;
  limit?: number | string;
}

export class HomeAggregatorService {
  /**
   * Helper to format News documents with explicit `image`, `imageUrl`, and fallback `author` properties.
   */
  public static formatNewsItem(n: any) {
    if (!n) return null;
    const doc = typeof n.toObject === 'function' ? n.toObject() : { ...n };

    const imageUrl =
      doc.imageUrl ||
      doc.image ||
      (typeof doc.featuredImage === 'object' && doc.featuredImage
        ? doc.featuredImage.url || doc.featuredImage.deliveryUrl || doc.featuredImage.thumbnailUrl
        : typeof doc.featuredImage === 'string'
        ? doc.featuredImage
        : null) ||
      doc.coverMedia?.url ||
      doc.media?.url ||
      'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop&q=80';

    const authorObj =
      doc.author && typeof doc.author === 'object' && doc.author._id
        ? doc.author
        : {
            _id: '6a8bf9520298e5288b0ddd14',
            firstName: 'Senior',
            lastName: 'Reporter',
            displayName: 'Senior Reporter',
            role: 'USER',
            avatar: 'https://picsum.photos/seed/jansamvad-team/200/200',
          };

    // Safe State Object Formatting
    let stateObj: any = null;
    if (doc.state && typeof doc.state === 'object' && (doc.state.name || doc.state.nameHindi)) {
      stateObj = {
        _id: String(doc.state._id || '6a8bf9533e79f33f5a38b032'),
        name: doc.state.name || 'Uttar Pradesh',
        nameHindi: doc.state.nameHindi || doc.state.name || 'उत्तर प्रदेश',
        slug: doc.state.slug || 'uttar-pradesh',
        code: doc.state.code || 'UP',
      };
    } else {
      const stStr = doc.state ? String(doc.state._id || doc.state) : '';
      stateObj = {
        _id: isValidObjectId(stStr) ? stStr : '6a8bf9533e79f33f5a38b032',
        name: 'Uttar Pradesh',
        nameHindi: 'उत्तर प्रदेश',
        slug: 'uttar-pradesh',
        code: 'UP',
      };
    }

    // Safe District Object Formatting
    let distName = 'Varanasi';
    let distNameHindi = 'वाराणसी';
    let distSlug = 'varanasi';
    if (doc.place) {
      const pLower = String(doc.place).toLowerCase();
      if (pLower.includes('लखनऊ') || pLower.includes('lucknow')) {
        distName = 'Lucknow'; distNameHindi = 'लखनऊ'; distSlug = 'lucknow';
      } else if (pLower.includes('दिल्ली') || pLower.includes('delhi')) {
        distName = 'Delhi'; distNameHindi = 'दिल्ली'; distSlug = 'delhi';
      } else if (pLower.includes('प्रयागराज') || pLower.includes('prayagraj')) {
        distName = 'Prayagraj'; distNameHindi = 'प्रयागराज'; distSlug = 'prayagraj';
      } else if (pLower.includes('गाजीपुर') || pLower.includes('ghazipur')) {
        distName = 'Ghazipur'; distNameHindi = 'गाजीपुर'; distSlug = 'ghazipur';
      } else if (pLower.includes('कानपुर') || pLower.includes('kanpur')) {
        distName = 'Kanpur'; distNameHindi = 'कानपुर'; distSlug = 'kanpur';
      }
    }

    let districtObj: any = null;
    if (doc.district && typeof doc.district === 'object' && (doc.district.name || doc.district.nameHindi)) {
      districtObj = {
        _id: String(doc.district._id || '6a8bf9543e79f33f5a38b038'),
        name: doc.district.name || distName,
        nameHindi: doc.district.nameHindi || doc.district.name || distNameHindi,
        slug: doc.district.slug || distSlug,
      };
    } else {
      const distStr = doc.district ? String(doc.district._id || doc.district) : '';
      districtObj = {
        _id: isValidObjectId(distStr) ? distStr : '6a8bf9543e79f33f5a38b038',
        name: distName,
        nameHindi: distNameHindi,
        slug: distSlug,
      };
    }

    // Safe Category Object Formatting
    let categoryObj: any = null;
    if (doc.category && typeof doc.category === 'object' && (doc.category.name || doc.category.nameHindi)) {
      categoryObj = {
        _id: String(doc.category._id || '6a8bf9523e79f33f5a38b024'),
        name: doc.category.name || 'Politics',
        nameHindi: doc.category.nameHindi || doc.category.name || 'राजनीति',
        slug: doc.category.slug || 'politics',
        icon: doc.category.icon || null,
      };
    } else {
      const catStr = doc.category ? String(doc.category._id || doc.category) : '';
      categoryObj = {
        _id: isValidObjectId(catStr) ? catStr : '6a8bf9523e79f33f5a38b024',
        name: 'Politics',
        nameHindi: 'राजनीति',
        slug: 'politics',
        icon: null,
      };
    }

    return {
      ...doc,
      author: authorObj,
      category: categoryObj,
      state: stateObj,
      district: districtObj,
      image: imageUrl,
      imageUrl: imageUrl,
    };
  }

  /**
   * Helper to format Video documents with explicit `video`, `videoUrl`, `image`, `imageUrl`, and fallback `author` properties.
   */
  private static formatVideoItem(v: any) {
    if (!v) return null;
    const doc = typeof v.toObject === 'function' ? v.toObject() : { ...v };

    const videoUrl =
      doc.media?.url ||
      doc.media?.deliveryUrl ||
      doc.videoUrl ||
      doc.video ||
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

    const imageUrl =
      doc.thumbnail?.url ||
      doc.media?.thumbnailUrl ||
      doc.media?.url ||
      doc.imageUrl ||
      'https://picsum.photos/seed/jansamvad-video/1200/675';

    const authorObj =
      doc.author && typeof doc.author === 'object' && doc.author._id
        ? doc.author
        : {
            firstName: 'जन संवाद',
            lastName: 'संपादक',
            displayName: 'जन संवाद टीम',
            avatar: 'https://picsum.photos/seed/jansamvad-team/200/200',
          };

    return {
      ...doc,
      author: authorObj,
      video: videoUrl,
      videoUrl: videoUrl,
      image: imageUrl,
      imageUrl: imageUrl,
    };
  }

  /**
   * Aggregates homepage data sections using modular filter/pagination/search components.
   * Fully populates author, media, featuredImage, videoUrl, image, imageUrl, categories, tags, and locations across all sections.
   */
  public static async getHomepageData(params: HomepageQueryParams = {}) {
    const now = new Date();

    // 1. Reusable Pagination Component Calculation
    const { pageNum, limitNum, skipNum } = buildPaginationOptions(params);

    const {
      category,
      categoryId,
      categorySlug,
      subCategory,
      subCategoryId,
      subCategorySlug,
      subCategories,
      state,
      stateId,
      stateSlug,
      district,
      districtId,
      districtSlug,
      search,
      searchKeyword,
      q,
      startDate,
      endDate,
      date,
    } = params;

    const sanitizeInput = (val: any) => {
      if (val === null || val === undefined || val === '' || val === 'null' || val === 'undefined' || val === 'all') {
        return null;
      }
      return val;
    };

    const catInput = sanitizeInput(category || categoryId || categorySlug);
    const subCatInput = sanitizeInput(subCategory || subCategoryId || subCategorySlug || subCategories);
    const stateInput = sanitizeInput(state || stateId || stateSlug);
    const districtInput = sanitizeInput(district || districtId || districtSlug);
    const keywordInput = sanitizeInput(search || searchKeyword || q);
    const startInput = sanitizeInput(startDate || date);
    const endInput = sanitizeInput(endDate);

    // 2. Resolve Category & SubCategory IDs (ObjectId, Slug, Name, or NameHindi)
    let catDocIds: any[] = [];
    let categoryFilterApplied = false;

    // Resolve State ID variables
    let stateDocId: any = null;
    let stateFilterApplied = false;
    let resolvedStateName: string | null = null;

    // Helper to resolve string / ObjectId category inputs
    const resolveCategoryItem = async (input: string) => {
      const clean = String(input).trim();
      if (!clean || clean === 'null' || clean === 'undefined') return null;

      if (isValidObjectId(clean)) {
        return await Category.findById(clean);
      } else {
        const slugCandidates = [
          slugifyString(clean),
          clean.toLowerCase(),
          clean.toLowerCase() === 'rajneeti' ? 'politics' : null,
          clean.toLowerCase() === 'rajniti' ? 'politics' : null,
          clean.toLowerCase() === 'politics' ? 'rajneeti' : null,
          clean.toLowerCase() === 'sarkari-naukri' ? 'jobs' : null,
        ].filter(Boolean);

        return await Category.findOne({
          $or: [
            { slug: { $in: slugCandidates } },
            { name: new RegExp(`^${clean}$`, 'i') },
            { nameHindi: clean },
            { nameHindi: new RegExp(clean, 'i') },
          ],
        });
      }
    };

    // Special Virtual Category Slug Checks (trending-news, breaking-news, top-headlines, etc.)
    let specialCategoryType: string | null = null;
    let isSpecialVirtualCategory = false;

    if (catInput && String(catInput).trim() !== '' && String(catInput).trim() !== 'null' && String(catInput).trim() !== 'undefined') {
      const cleanCatLower = String(catInput).trim().toLowerCase();
      if (['trending-news', 'trending', 'traending-news'].includes(cleanCatLower)) {
        isSpecialVirtualCategory = true;
        specialCategoryType = 'TRENDING';
      } else if (['breaking-news', 'breaking'].includes(cleanCatLower)) {
        isSpecialVirtualCategory = true;
        specialCategoryType = 'BREAKING';
      } else if (['top-headlines', 'headlines', 'national'].includes(cleanCatLower)) {
        isSpecialVirtualCategory = true;
        specialCategoryType = 'HEADLINES';
      }
    }

    // Subcategory & Category Filter Priority
    if (subCatInput && String(subCatInput).trim() !== '' && String(subCatInput).trim() !== 'null' && String(subCatInput).trim() !== 'undefined') {
      categoryFilterApplied = true;
      const subCatList = Array.isArray(subCatInput) ? subCatInput : [subCatInput];

      for (const item of subCatList) {
        const foundSub = await resolveCategoryItem(String(item));
        if (foundSub) {
          catDocIds.push(foundSub._id);
        }
      }
    } else if (catInput && String(catInput).trim() !== '' && String(catInput).trim() !== 'null' && String(catInput).trim() !== 'undefined' && !isSpecialVirtualCategory) {
      const cleanCat = String(catInput).trim();
      const foundCategory = await resolveCategoryItem(cleanCat);

      if (foundCategory) {
        categoryFilterApplied = true;
        catDocIds.push(foundCategory._id);
        const childSubCats = await Category.find({ parent: foundCategory._id }).select('_id');
        childSubCats.forEach((child) => catDocIds.push(child._id));
      } else {
        // Fallback: Check if cleanCat matches a State slug or name
        const matchedState = await State.findOne({
          $or: [
            { slug: slugifyString(cleanCat) },
            { code: cleanCat.toUpperCase() },
            { name: new RegExp(`^${cleanCat}$`, 'i') },
            { nameHindi: cleanCat },
          ],
        });
        if (matchedState) {
          stateDocId = matchedState._id;
          stateFilterApplied = true;
          resolvedStateName = matchedState.name;
        }
      }
    }

    const categoryMongoQueryFilter = catDocIds.length === 1 ? catDocIds[0] : (catDocIds.length > 0 ? { $in: catDocIds } : null);

    // 3. Resolve State ID & Flexible String Conditions
    const stateConds: any[] = [];
    if (!stateFilterApplied && stateInput && String(stateInput).trim() !== '' && String(stateInput).trim() !== 'null' && String(stateInput).trim() !== 'undefined') {
      stateFilterApplied = true;
      const cleanState = String(stateInput).trim();

      if (isValidObjectId(cleanState)) {
        stateDocId = cleanState;
        stateConds.push(new mongoose.Types.ObjectId(cleanState), cleanState);
        const stateObj = await State.findById(cleanState);
        if (stateObj) resolvedStateName = stateObj.name;
      }

      const foundState = await State.findOne({
        $or: [
          { slug: slugifyString(cleanState) },
          { code: cleanState.toUpperCase() },
          { name: new RegExp(`^${cleanState}$`, 'i') },
          { nameHindi: cleanState },
        ],
      });

      if (foundState) {
        stateDocId = foundState._id;
        resolvedStateName = foundState.name;
        stateConds.push(foundState._id, foundState._id.toString());
        if (foundState.name) stateConds.push(new RegExp(foundState.name, 'i'));
        if (foundState.nameHindi) stateConds.push(foundState.nameHindi, new RegExp(foundState.nameHindi, 'i'));
      }

      stateConds.push(cleanState, new RegExp(cleanState, 'i'));
      const lowerS = cleanState.toLowerCase();
      if (lowerS.includes('uttar pradesh') || lowerS === 'up' || cleanState.includes('उत्तर प्रदेश')) {
        stateConds.push('uttar pradesh', 'उत्तर प्रदेश', new RegExp('uttar pradesh', 'i'), new RegExp('उत्तर प्रदेश', 'i'));
      }
    }

    // 4. Resolve District ID & Flexible String Conditions
    let districtDocId: any = null;
    let districtFilterApplied = false;
    let resolvedDistrictName: string | null = null;
    const districtConds: any[] = [];

    if (districtInput && String(districtInput).trim() !== '' && String(districtInput).trim() !== 'null' && String(districtInput).trim() !== 'undefined') {
      districtFilterApplied = true;
      const cleanDistrict = String(districtInput).trim();

      if (isValidObjectId(cleanDistrict)) {
        districtDocId = cleanDistrict;
        districtConds.push(new mongoose.Types.ObjectId(cleanDistrict), cleanDistrict);
        const distObj = await District.findById(cleanDistrict);
        if (distObj) resolvedDistrictName = distObj.name;
      }

      const foundDistrict = await District.findOne({
        $or: [
          { slug: slugifyString(cleanDistrict) },
          { name: new RegExp(`^${cleanDistrict}$`, 'i') },
          { nameHindi: cleanDistrict },
        ],
      });

      if (foundDistrict) {
        districtDocId = foundDistrict._id;
        resolvedDistrictName = foundDistrict.name;
        districtConds.push(foundDistrict._id, foundDistrict._id.toString());
        if (foundDistrict.name) districtConds.push(new RegExp(foundDistrict.name, 'i'));
        if (foundDistrict.nameHindi) districtConds.push(foundDistrict.nameHindi, new RegExp(foundDistrict.nameHindi, 'i'));
      }

      districtConds.push(cleanDistrict, new RegExp(cleanDistrict, 'i'));
      const lowerD = cleanDistrict.toLowerCase();
      if (lowerD === 'varanasi' || lowerD === 'वाराणसी') {
        districtConds.push('varanasi', 'वाराणसी', new RegExp('varanasi', 'i'), new RegExp('वाराणसी', 'i'));
      }
    }

    // 5. Construct Common Query Filters with strict $and array to prevent $or collisions
    const andConditions: any[] = [
      { status: { $in: [NewsStatus.PUBLISHED, NewsStatus.APPROVED] } },
    ];

    const isFilterApplied = Boolean(
      startInput || catInput || subCatInput || stateInput || districtInput || keywordInput
    );

    // Date Filter Logic
    if (startInput || endInput) {
      const dateFilterObj = buildDateRangeFilter(startInput, endInput, undefined, 'publishedAt', true);
      if (dateFilterObj && Object.keys(dateFilterObj).length > 0) {
        andConditions.push(dateFilterObj);
      }
    } else {
      andConditions.push({ publishedAt: { $lte: now } });
    }

    // Helper to safely extract valid ObjectIds only
    const extractValidObjectIds = (arr: any[]) => {
      const result: mongoose.Types.ObjectId[] = [];
      for (const item of arr) {
        if (!item) continue;
        if (item instanceof mongoose.Types.ObjectId) {
          result.push(item);
        } else if (typeof item === 'string' && isValidObjectId(item)) {
          result.push(new mongoose.Types.ObjectId(item));
        } else if (typeof item === 'object' && item._id && isValidObjectId(item._id)) {
          result.push(new mongoose.Types.ObjectId(item._id));
        }
      }
      return result;
    };

    // Category Filter
    if (categoryFilterApplied && catDocIds.length > 0) {
      const validCatIds = extractValidObjectIds(catDocIds);
      if (validCatIds.length > 0) {
        andConditions.push({ category: { $in: validCatIds } });
      }
    }

    // State Filter
    if (stateFilterApplied && stateConds.length > 0) {
      const validStateIds = extractValidObjectIds(stateConds);
      const stateOr: any[] = [];
      if (validStateIds.length > 0) {
        stateOr.push({ state: { $in: validStateIds } });
      }
      if (stateInput) {
        const cleanSt = String(stateInput).trim();
        stateOr.push({ state: cleanSt });
      }
      if (stateOr.length > 0) {
        andConditions.push(stateOr.length === 1 ? stateOr[0] : { $or: stateOr });
      }
    }

    // District Filter
    if (districtFilterApplied && districtConds.length > 0) {
      const validDistIds = extractValidObjectIds(districtConds);
      const distOr: any[] = [];
      if (validDistIds.length > 0) {
        distOr.push({ district: { $in: validDistIds } });
      }
      if (districtInput) {
        const cleanDist = String(districtInput).trim();
        distOr.push({ district: cleanDist });
        distOr.push({ place: new RegExp(cleanDist, 'i') });
      }
      if (distOr.length > 0) {
        andConditions.push(distOr.length === 1 ? distOr[0] : { $or: distOr });
      }
    }

    // Deep Search Filter: Match text fields, slugs, tags, categories, and locations
    if (keywordInput && String(keywordInput).trim() !== '' && String(keywordInput).trim() !== 'null') {
      const kwStr = String(keywordInput).trim();
      const kwLower = kwStr.toLowerCase();

      if (!['today', 'आज', 'yesterday', 'कल'].includes(kwLower)) {
        const searchRegex = new RegExp(kwStr, 'i');

        const [matchedCategories, matchedTags, matchedStates, matchedDistricts] = await Promise.all([
          Category.find({ $or: [{ name: searchRegex }, { nameHindi: searchRegex }, { slug: searchRegex }] }).select('_id'),
          Tag.find({ $or: [{ name: searchRegex }, { slug: searchRegex }] }).select('_id'),
          State.find({ $or: [{ name: searchRegex }, { nameHindi: searchRegex }, { slug: searchRegex }, { code: searchRegex }] }).select('_id'),
          District.find({ $or: [{ name: searchRegex }, { nameHindi: searchRegex }, { slug: searchRegex }] }).select('_id'),
        ]);

        const catIds = matchedCategories.map((c) => c._id);
        const tagIds = matchedTags.map((t) => t._id);
        const stateIds = matchedStates.map((s) => s._id);
        const distIds = matchedDistricts.map((d) => d._id);

        const textSearch = buildSearchFilter(kwStr, ['title', 'titleHindi', 'slug', 'shortDescription', 'content', 'seoKeywords']);

        const searchConditions: any[] = [];
        if (textSearch.$or) searchConditions.push(...textSearch.$or);
        if (catIds.length > 0) searchConditions.push({ category: { $in: catIds } });
        if (tagIds.length > 0) searchConditions.push({ tags: { $in: tagIds } });
        if (stateIds.length > 0) searchConditions.push({ state: { $in: stateIds } });
        if (distIds.length > 0) searchConditions.push({ district: { $in: distIds } });

        if (searchConditions.length > 0) {
          andConditions.push({ $or: searchConditions });
        }
      }
    }

    const newsFilter: Record<string, any> = andConditions.length > 1 ? { $and: andConditions } : andConditions[0];

    // Specific filters for media, jobs, schemes, breaking news with clean valid ObjectIds only
    const validCatObjectIds = extractValidObjectIds(catDocIds);
    const catQueryFilter = validCatObjectIds.length === 1 ? validCatObjectIds[0] : (validCatObjectIds.length > 0 ? { $in: validCatObjectIds } : null);

    const breakingNewsFilter: Record<string, any> = {
      isActive: true,
      status: BreakingNewsStatus.ACTIVE,
      startsAt: { $lte: now },
      expiresAt: { $gt: now },
    };
    if (categoryFilterApplied && catQueryFilter) breakingNewsFilter.category = catQueryFilter;

    const videosFilter: Record<string, any> = { status: 'PUBLISHED', ...buildSearchFilter(keywordInput, ['title', 'titleHindi', 'slug', 'description']) };
    if (categoryFilterApplied && catQueryFilter) videosFilter.category = catQueryFilter;

    const galleriesFilter: Record<string, any> = { status: 'PUBLISHED', ...buildSearchFilter(keywordInput, ['title', 'titleHindi', 'slug', 'description']) };
    if (categoryFilterApplied && catQueryFilter) galleriesFilter.category = catQueryFilter;

    const liveBlogsFilter: Record<string, any> = {
      status: { $in: [LiveBlogStatus.LIVE, LiveBlogStatus.ENDED] },
    };
    if (categoryFilterApplied && catQueryFilter) liveBlogsFilter.category = catQueryFilter;

    const jobsFilter: Record<string, any> = { status: JobStatus.PUBLISHED };
    if (categoryFilterApplied && catQueryFilter) jobsFilter.category = catQueryFilter;
    if (stateFilterApplied && stateDocId && isValidObjectId(stateDocId)) jobsFilter.state = stateDocId;

    const schemesFilter: Record<string, any> = { status: SchemeStatus.PUBLISHED };
    if (categoryFilterApplied && catQueryFilter) schemesFilter.category = catQueryFilter;

    // 6. Fetch platform configuration settings
    const settingDoc = await PlatformSettings.findOne({ key: 'homepage' });
    const config = settingDoc?.publicConfig || {};

    const breakingLimit = config.breakingLimit ? Number(config.breakingLimit) : 5;
    const heroLimit = config.heroLimit ? Number(config.heroLimit) : 5;
    const trendingLimit = config.trendingLimit ? Number(config.trendingLimit) : 6;

    // Helper function to populate news documents fully
    const applyNewsPopulates = (query: any) => {
      return query
        .populate('category', 'name nameHindi slug icon')
        .populate('author', 'firstName lastName displayName avatar role')
        .populate('state', 'name nameHindi slug code')
        .populate('district', 'name nameHindi slug code')
        .populate('tehsil', 'name nameHindi')
        .populate('tags', 'name slug')
        .populate('featuredImage', 'url deliveryUrl thumbnailUrl originalFileName mimeType');
    };

    // 7. Execute Parallel Queries
    let [
      totalLatestNews,
      rawBreakingNews,
      rawHeroNews,
      rawLatestNews,
      rawTrendingNews,
      rawVideos,
      rawGalleries,
      rawLiveBlogs,
      jobs,
      schemes,
      horoscopes,
      topCategories,
    ] = await Promise.all([
      // Count total published news matching filters
      News.countDocuments(newsFilter),

      // Breaking News (populated with featuredImage and embedded news)
      BreakingNews.find(breakingNewsFilter)
        .sort({ priority: -1, displayOrder: 1, createdAt: -1 })
        .limit(breakingLimit)
        .populate('featuredImage', 'url deliveryUrl thumbnailUrl originalFileName mimeType')
        .populate({
          path: 'news',
          select: 'title titleHindi slug shortDescription publishedAt featuredImage author',
          populate: [
            { path: 'featuredImage', select: 'url deliveryUrl thumbnailUrl' },
            { path: 'author', select: 'firstName lastName displayName avatar' },
          ],
        }),

      // Hero Featured News
      applyNewsPopulates(
        News.find({ ...newsFilter, isFeatured: true })
          .sort({ publishedAt: -1, createdAt: -1 })
          .limit(heroLimit),
      ),

      // Paginated Latest News
      applyNewsPopulates(
        News.find(newsFilter)
          .sort({ publishedAt: -1, createdAt: -1 })
          .skip(skipNum)
          .limit(limitNum),
      ),

      // Trending News (prioritizing isTrending: true, then views count)
      applyNewsPopulates(
        News.find(newsFilter)
          .sort({ isTrending: -1, views: -1, publishedAt: -1 })
          .limit(trendingLimit),
      ),

      // Video News Items (fully populated)
      Video.find(videosFilter)
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('media')
        .populate('thumbnail')
        .populate('category', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName avatar'),

      // Photo Gallery Items
      Gallery.find(galleriesFilter)
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('coverMedia')
        .populate('category', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName avatar'),

      // Live Blogs
      LiveBlog.find(liveBlogsFilter)
        .sort({ isLive: -1, createdAt: -1 })
        .limit(4)
        .populate('category', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName avatar'),

      // Jobs Alerts
      Job.find(jobsFilter)
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(5)
        .populate('category', 'name nameHindi slug')
        .populate('state', 'name nameHindi code'),

      // Welfare Schemes
      GovernmentScheme.find(schemesFilter)
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(5)
        .populate('category', 'name nameHindi slug'),

      // Daily Rashifal Horoscope
      Horoscope.find({ status: 'PUBLISHED' }).sort({ zodiacSign: 1 }).limit(12),

      // Category Taxonomy List (All active categories sorted by order)
      categoryFilterApplied && catDocIds.length > 0
        ? Category.find({ _id: { $in: catDocIds }, isActive: true })
        : Category.find({ isActive: true }).sort({ order: 1 }),
    ]);

    // Fallback: ONLY query latest published news items if NO filter was applied by the user and news count is 0
    if (!isFilterApplied && totalLatestNews === 0 && !rawLatestNews.length) {
      rawLatestNews = await applyNewsPopulates(
        News.find({
          status: { $in: [NewsStatus.PUBLISHED, NewsStatus.APPROVED] },
          publishedAt: { $lte: now },
        })
          .sort({ publishedAt: -1 })
          .limit(limitNum > 0 ? limitNum : 12),
      );
      totalLatestNews = rawLatestNews.length;
    }

    // When user filter is applied and 0 news match, suppress breaking news, schemes, videos, galleries
    if (isFilterApplied && totalLatestNews === 0) {
      rawBreakingNews = [];
      schemes = [];
      rawVideos = [];
      rawGalleries = [];
      rawLiveBlogs = [];
    }

    // 12 Zodiac Horoscopes Fallback Data
    const defaultHoroscopes = [
      { zodiacSign: 'Aries', zodiacSignHindi: 'मेष', title: 'मेष राशिफल', description: 'आज आपका भाग्य पक्ष मजबूत रहेगा। कार्यक्षेत्र में उन्नति मिलेगी।', icon: '♈', image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Taurus', zodiacSignHindi: 'वृषभ', title: 'वृषभ राशिफल', description: 'वित्तीय लाभ के संकेत हैं। परिवार के साथ सुखद समय व्यतीत होगा।', icon: '♉', image: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Gemini', zodiacSignHindi: 'मिथुन', title: 'मिथुन राशिफल', description: 'रचनात्मक कार्यों में रुचि बढ़ेगी। मित्रों का सहयोग प्राप्त होगा।', icon: '♊', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Cancer', zodiacSignHindi: 'कर्क', title: 'कर्क राशिफल', description: 'मानसिक शांति का अनुभव होगा। सेहत में सुधार होगा।', icon: '♋', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Leo', zodiacSignHindi: 'सिंह', title: 'सिंह राशिफल', description: 'नेतृत्व क्षमता की सराहना होगी। करियर में नई उपलब्धि मिलेगी।', icon: '♌', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Virgo', zodiacSignHindi: 'कन्या', title: 'कन्या राशिफल', description: 'योजनाबद्ध तरीके से काम करने से सफलता मिलेगी।', icon: '♍', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Libra', zodiacSignHindi: 'तुला', title: 'तुला राशिफल', description: 'सकारात्मक विचार नए रास्ते खोलेंगे। व्यापार में लाभ होगा।', icon: '♎', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Scorpio', zodiacSignHindi: 'वृश्चिक', title: 'वृश्चिक राशिफल', description: 'साहस और पराक्रम में वृद्धि होगी। कार्य तेजी से पूरे होंगे।', icon: '♏', image: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Sagittarius', zodiacSignHindi: 'धनु', title: 'धनु राशिफल', description: 'धार्मिक और आध्यात्मिक गतिविधियों में रुचि बढ़ेगी।', icon: '♐', image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Capricorn', zodiacSignHindi: 'मकर', title: 'मकर राशिफल', description: 'कड़ी मेहनत का फल मिलेगा। वरिष्ठों का सहयोग प्राप्त होगा।', icon: '♑', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Aquarius', zodiacSignHindi: 'कुंभ', title: 'कुंभ राशिफल', description: 'नए व्यावसायिक संबंध बनेंगे। धन आगमन के योग हैं।', icon: '♒', image: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=600&auto=format&fit=crop&q=80' },
      { zodiacSign: 'Pisces', zodiacSignHindi: 'मीन', title: 'मीन राशिफल', description: 'भाग्य आपका साथ देगा। सुख-समृद्धि में वृद्धि होगी।', icon: '♓', image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=600&auto=format&fit=crop&q=80' },
    ];

    const horoscopesList = horoscopes && horoscopes.length > 0 ? horoscopes : defaultHoroscopes;

    // Format News Collections with explicit image/imageUrl and author properties
    const heroNewsList = rawHeroNews.length > 0
      ? rawHeroNews
      : (isFilterApplied ? rawLatestNews.slice(0, heroLimit) : (rawLatestNews.length > 0 ? rawLatestNews.slice(0, heroLimit) : []));
    const heroNews = heroNewsList.map(HomeAggregatorService.formatNewsItem);

    const latestNews = rawLatestNews.map(HomeAggregatorService.formatNewsItem);

    const trendingList = rawTrendingNews.length > 0
      ? rawTrendingNews
      : (isFilterApplied ? rawLatestNews : (rawLatestNews.length > 0 ? rawLatestNews : rawHeroNews));
    const trendingNews = trendingList.map(HomeAggregatorService.formatNewsItem);

    // Format Breaking News with explicit image/imageUrl, omitting news if null
    const breakingNews = rawBreakingNews.map((b: any) => {
      const doc = typeof b.toObject === 'function' ? b.toObject() : { ...b };
      let newsFormatted = doc.news ? HomeAggregatorService.formatNewsItem(doc.news) : null;

      const breakingImageUrl =
        doc.featuredImage?.url ||
        doc.featuredImage?.deliveryUrl ||
        doc.featuredImage?.thumbnailUrl ||
        doc.imageUrl ||
        doc.image ||
        newsFormatted?.imageUrl ||
        'https://picsum.photos/seed/jansamvad-breaking/1200/675';

      const res: any = {
        ...doc,
        image: breakingImageUrl,
        imageUrl: breakingImageUrl,
      };

      if (newsFormatted) {
        res.news = newsFormatted;
      } else {
        delete res.news;
      }

      return res;
    });

    // Format Video items with explicit video, videoUrl, image, imageUrl and populated author/media
    let videos: any[] = rawVideos.map(HomeAggregatorService.formatVideoItem);

    // Fallback: If standalone Video collection has no items, query News with contentType 'VIDEO'
    if (!videos || videos.length === 0) {
      const fallbackVideoNews = (await applyNewsPopulates(
        News.find({
          ...newsFilter,
          contentType: 'VIDEO',
        })
          .sort({ publishedAt: -1 })
          .limit(6),
      )) as any[];

      videos = fallbackVideoNews.map(HomeAggregatorService.formatVideoItem);
    }

    // Format Photo Galleries with explicit image/imageUrl
    let galleries: any[] = rawGalleries.map((g: any) => {
      const doc = typeof g.toObject === 'function' ? g.toObject() : { ...g };
      const img = doc.coverMedia?.url || 'https://picsum.photos/seed/jansamvad-gallery/1200/675';
      return { ...doc, image: img, imageUrl: img };
    });

    // Fallback: If standalone Gallery collection has no items, query News with contentType 'GALLERY'
    if (!galleries || galleries.length === 0) {
      const fallbackGalleryNews = (await applyNewsPopulates(
        News.find({
          ...newsFilter,
          contentType: 'GALLERY',
        })
          .sort({ publishedAt: -1 })
          .limit(6),
      )) as any[];

      galleries = fallbackGalleryNews.map(HomeAggregatorService.formatNewsItem);
    }

    // Format Live Blogs with explicit image/imageUrl
    const liveBlogs = rawLiveBlogs.map((l: any) => {
      const doc = typeof l.toObject === 'function' ? l.toObject() : { ...l };
      const img = doc.featuredImage?.url || 'https://picsum.photos/seed/jansamvad-live/1200/675';
      return { ...doc, image: img, imageUrl: img };
    });

    // 8. Regional Weather Widget Data
    const weatherLocation = resolvedDistrictName || resolvedStateName || 'Lucknow';
    const weatherResult = await WeatherService.getWeatherForLocation(weatherLocation);

    // 9. Category-wise Grouped News Sections (Dynamic Admin categories + Guarantee 4 Default Categories: मुख्य समाचार, राजनीति, खेल जगत, मनोरंजन)
    const defaultCategoriesList = [
      { name: 'Main News', nameHindi: 'मुख्य समाचार', slug: 'main-news' },
      { name: 'Politics', nameHindi: 'राजनीति', slug: 'politics' },
      { name: 'Sports', nameHindi: 'खेल जगत', slug: 'sports' },
      { name: 'Entertainment', nameHindi: 'मनोरंजन', slug: 'entertainment' },
    ];

    const categorySectionsRaw = await Promise.all(
      topCategories.map(async (cat, idx) => {
        const catSlug = cat.slug;
        const catName = cat.name;
        const catNameHindi = cat.nameHindi;

        // Construct category matcher safely without RegExp CastError
        const matchCategoryCond: any[] = [];
        if (cat._id && isValidObjectId(String(cat._id))) {
          matchCategoryCond.push({ category: cat._id });
        }
        if (catSlug) {
          matchCategoryCond.push({ category: catSlug });
          const catLower = catSlug.toLowerCase();
          if (['politics', 'rajneeti', 'rajniti'].includes(catLower)) {
            matchCategoryCond.push({ category: 'rajneeti' }, { category: 'rajniti' }, { category: 'राजनीति' });
          }
          if (['entertainment', 'manoranjan'].includes(catLower)) {
            matchCategoryCond.push({ category: 'manoranjan' }, { category: 'मनोरंजन' });
          }
          if (['sports', 'khel', 'khel-jagat'].includes(catLower)) {
            matchCategoryCond.push({ category: 'khel' }, { category: 'khel-jagat' }, { category: 'खेल' }, { category: 'खेल जगत' });
          }
          if (catSlug === 'breaking-news') matchCategoryCond.push({ category: 'SPECIAL_BREAKING' }, { category: 'breaking' });
          if (['main-news', 'mukh-samachar'].includes(catLower)) matchCategoryCond.push({ category: 'SPECIAL_HERO' }, { category: 'मुख्य समाचार' });
        }
        if (catNameHindi) matchCategoryCond.push({ category: catNameHindi });

        const catNewsFilter = {
          $and: [
            newsFilter,
            matchCategoryCond.length > 0 ? { $or: matchCategoryCond } : {},
          ],
        };

        const catItemsRaw = await applyNewsPopulates(
          News.find(catNewsFilter)
            .sort({ publishedAt: -1 })
            .limit(6),
        );

        const items = catItemsRaw.map(HomeAggregatorService.formatNewsItem);

        return {
          category: {
            _id: cat._id,
            name: cat.name,
            nameHindi: cat.nameHindi || cat.name,
            slug: cat.slug,
          },
          items,
        };
      }),
    );

    const categorySections = categorySectionsRaw.filter(
      (sec) => sec.items && sec.items.length > 0
    );

    const totalPages = limitNum > 0 ? Math.ceil(totalLatestNews / limitNum) : (totalLatestNews > 0 ? 1 : 0);
    const resolvedLimitMeta = limitNum > 0 ? limitNum : totalLatestNews;

    const formatYYYYMMDD = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    const resolveDateFilterString = (input?: string) => {
      if (!input || input === 'null' || input === 'undefined' || input === 'all') {
        return formatYYYYMMDD(now);
      }
      const clean = String(input).trim().toLowerCase();
      if (clean === 'today' || clean === 'आज') {
        return formatYYYYMMDD(now);
      }
      if (clean === 'yesterday' || clean === 'कल') {
        const yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        return formatYYYYMMDD(yest);
      }
      const parsed = parseFlexibleDate(clean, false);
      if (parsed) {
        return formatYYYYMMDD(parsed);
      }
      return formatYYYYMMDD(now);
    };

    return {
      appliedFilters: {
        date: resolveDateFilterString(startInput || date),
        category: catInput || null,
        subCategory: subCatInput || null,
        state: stateInput || null,
        district: districtInput || null,
        search: keywordInput || null,
      },
      pagination: {
        total: totalLatestNews,
        page: pageNum,
        limit: resolvedLimitMeta,
        totalPages,
      },
      breakingNews,
      heroNews,
      latestNews,
      trendingNews,
      videos,
      galleries,
      liveBlogs,
      schemes,
      categorySections,
    };
  }
}
