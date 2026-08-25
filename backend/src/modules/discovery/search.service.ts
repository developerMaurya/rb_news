import { News, NewsStatus } from '../news/news.model';
import { Video } from '../media/video.model';
import { Gallery } from '../media/gallery.model';
import { LiveBlog, LiveBlogStatus } from '../special-content/liveBlog.model';
import { Job, JobStatus } from '../other-content/job.model';
import { GovernmentScheme, SchemeStatus } from '../other-content/scheme.model';
import { TrendingSearch } from './trendingSearch.model';

export interface SearchOptions {
  q?: string;
  page?: number;
  limit?: number;
  type?: string;
  category?: string;
  state?: string;
  district?: string;
  tehsil?: string;
  fromDate?: string;
  toDate?: string;
  sort?: string;
  isPublic?: boolean;
}

export class SearchService {
  /**
   * Performs global multi-model content search.
   */
  public static async search(options: SearchOptions) {
    const {
      q,
      page = 1,
      limit = 20,
      type = 'all',
      category,
      state,
      district,
      tehsil,
      fromDate,
      toDate,
      isPublic = true,
    } = options;

    const cleanQuery = q ? q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
    if (cleanQuery) {
      this.recordSearchQuery(cleanQuery).catch(() => {});
    }

    const regex = cleanQuery ? new RegExp(cleanQuery, 'i') : null;
    const skip = (page - 1) * limit;

    // Date range filter helper
    const dateFilter: Record<string, unknown> = {};
    if (fromDate || toDate) {
      dateFilter.$gte = fromDate ? new Date(fromDate) : undefined;
      dateFilter.$lte = toDate ? new Date(toDate) : undefined;
    }

    const searchType = (type || 'all').toLowerCase();

    // 1. News Search
    const searchNews = async () => {
      const filter: Record<string, unknown> = {};
      if (regex) {
        filter.$or = [{ title: regex }, { shortDescription: regex }, { content: regex }];
      }
      if (isPublic) {
        const now = new Date();
        filter.status = NewsStatus.PUBLISHED;
        filter.publishedAt = { $lte: now };
      }
      if (category) filter.category = category;
      if (state) filter.state = state;
      if (district) filter.district = district;
      if (tehsil) filter.tehsil = tehsil;
      if (dateFilter.$gte || dateFilter.$lte) filter.createdAt = dateFilter;

      const [items, total] = await Promise.all([
        News.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('category', 'name nameHindi slug')
          .populate('author', 'firstName lastName displayName avatar'),
        News.countDocuments(filter),
      ]);
      return { items, total };
    };

    // 2. Videos Search
    const searchVideos = async () => {
      const filter: Record<string, unknown> = {};
      if (regex) {
        filter.$or = [{ title: regex }, { description: regex }];
      }
      if (isPublic) filter.status = 'PUBLISHED';
      if (category) filter.category = category;

      const [items, total] = await Promise.all([
        Video.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('media')
          .populate('category', 'name nameHindi slug'),
        Video.countDocuments(filter),
      ]);
      return { items, total };
    };

    // 3. Galleries Search
    const searchGalleries = async () => {
      const filter: Record<string, unknown> = {};
      if (regex) {
        filter.$or = [{ title: regex }, { description: regex }];
      }
      if (isPublic) filter.status = 'PUBLISHED';
      if (category) filter.category = category;

      const [items, total] = await Promise.all([
        Gallery.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('coverMedia')
          .populate('category', 'name nameHindi slug'),
        Gallery.countDocuments(filter),
      ]);
      return { items, total };
    };

    // 4. Jobs Search
    const searchJobs = async () => {
      const filter: Record<string, unknown> = {};
      if (regex) {
        filter.$or = [{ title: regex }, { organization: regex }, { description: regex }];
      }
      if (isPublic) filter.status = JobStatus.PUBLISHED;

      const [items, total] = await Promise.all([
        Job.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('category', 'name nameHindi slug'),
        Job.countDocuments(filter),
      ]);
      return { items, total };
    };

    // 5. Schemes Search
    const searchSchemes = async () => {
      const filter: Record<string, unknown> = {};
      if (regex) {
        filter.$or = [{ title: regex }, { department: regex }, { description: regex }];
      }
      if (isPublic) filter.status = SchemeStatus.PUBLISHED;

      const [items, total] = await Promise.all([
        GovernmentScheme.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('category', 'name nameHindi slug'),
        GovernmentScheme.countDocuments(filter),
      ]);
      return { items, total };
    };

    // Dispatch search based on content type
    if (searchType === 'news') {
      const res = await searchNews();
      return { query: cleanQuery, total: res.total, page, limit, results: res.items };
    }
    if (searchType === 'video' || searchType === 'videos') {
      const res = await searchVideos();
      return { query: cleanQuery, total: res.total, page, limit, results: res.items };
    }
    if (searchType === 'gallery' || searchType === 'galleries') {
      const res = await searchGalleries();
      return { query: cleanQuery, total: res.total, page, limit, results: res.items };
    }
    if (searchType === 'job' || searchType === 'jobs') {
      const res = await searchJobs();
      return { query: cleanQuery, total: res.total, page, limit, results: res.items };
    }
    if (searchType === 'scheme' || searchType === 'schemes') {
      const res = await searchSchemes();
      return { query: cleanQuery, total: res.total, page, limit, results: res.items };
    }

    // Default 'all': execute across core models concurrently
    const [newsRes, videoRes, galleryRes, jobRes, schemeRes] = await Promise.all([
      searchNews(),
      searchVideos(),
      searchGalleries(),
      searchJobs(),
      searchSchemes(),
    ]);

    const totalResults =
      newsRes.total + videoRes.total + galleryRes.total + jobRes.total + schemeRes.total;

    return {
      query: cleanQuery,
      total: totalResults,
      page,
      limit,
      results: {
        news: newsRes.items,
        videos: videoRes.items,
        galleries: galleryRes.items,
        jobs: jobRes.items,
        schemes: schemeRes.items,
      },
    };
  }

  /**
   * Auto-complete search suggestions.
   */
  public static async getSuggestions(q: string) {
    const cleanQuery = q ? q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
    if (!cleanQuery) return [];

    const regex = new RegExp(cleanQuery, 'i');

    const [newsSuggestions, trendingSuggestions] = await Promise.all([
      News.find({ title: regex, status: NewsStatus.PUBLISHED })
        .select('title slug')
        .limit(5),
      TrendingSearch.find({ keyword: regex }).select('keyword').sort({ count: -1 }).limit(5),
    ]);

    const suggestions = new Set<string>();

    trendingSuggestions.forEach((t) => suggestions.add(t.keyword));
    newsSuggestions.forEach((n) => suggestions.add(n.title));

    return Array.from(suggestions).slice(0, 8);
  }

  /**
   * Helper to increment keyword counts for trending searches.
   */
  private static async recordSearchQuery(keyword: string) {
    if (!keyword || keyword.length < 2) return;
    const lowerKey = keyword.toLowerCase();

    await TrendingSearch.findOneAndUpdate(
      { keyword: lowerKey },
      { $inc: { count: 1 } },
      { upsert: true, new: true },
    );
  }
}
