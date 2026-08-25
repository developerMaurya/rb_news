import crypto from 'crypto';
import { AnalyticsEvent } from './analyticsEvent.model';
import { News } from '../news/news.model';
import { Video } from '../media/video.model';
import { Gallery } from '../media/gallery.model';
import { Job } from '../other-content/job.model';
import { GovernmentScheme } from '../other-content/scheme.model';
import { User } from '../users/user.model';

export interface RecordEventOptions {
  eventType: 'VIEW' | 'SHARE' | 'CLICK' | 'BOOKMARK' | 'VIDEO_PLAY' | 'GALLERY_VIEW';
  resourceType: 'News' | 'Video' | 'Gallery' | 'Job' | 'Scheme' | 'LiveBlog';
  resourceId: string;
  category?: string;
  state?: string;
  district?: string;
  author?: string;
  deviceType?: 'WEB' | 'ANDROID' | 'IOS';
  ipAddress?: string;
  sessionId?: string;
}

export interface PerformanceFilterOptions {
  fromDate?: string;
  toDate?: string;
  category?: string;
  state?: string;
  district?: string;
  author?: string;
}

export class AnalyticsService {
  /**
   * Safely records an engagement event and increments entity counter.
   */
  public static async recordEvent(options: RecordEventOptions) {
    const {
      eventType,
      resourceType,
      resourceId,
      category,
      state,
      district,
      author,
      deviceType = 'WEB',
      ipAddress,
      sessionId,
    } = options;

    const ipHash = ipAddress ? crypto.createHash('sha256').update(ipAddress).digest('hex') : undefined;
    const sessionHash = sessionId ? crypto.createHash('sha256').update(sessionId).digest('hex') : undefined;

    // Rate-throttle rapid duplicate view events from same IP within 1 minute
    if (eventType === 'VIEW' && ipHash) {
      const recentView = await AnalyticsEvent.findOne({
        eventType: 'VIEW',
        resourceType,
        resourceId,
        ipHash,
        createdAt: { $gte: new Date(Date.now() - 60000) },
      });
      if (recentView) {
        return { duplicate: true }; // Suppress duplicate rapid counter increment
      }
    }

    // 1. Create Analytics Event document
    await AnalyticsEvent.create({
      eventType,
      resourceType,
      resourceId,
      category: category || undefined,
      state: state || undefined,
      district: district || undefined,
      author: author || undefined,
      deviceType,
      ipHash,
      sessionHash,
      createdAt: new Date(),
    });

    // 2. Increment underlying resource view/share counters
    if (eventType === 'VIEW') {
      if (resourceType === 'News') {
        await News.findByIdAndUpdate(resourceId, { $inc: { views: 1 } });
      } else if (resourceType === 'Video') {
        await Video.findByIdAndUpdate(resourceId, { $inc: { views: 1 } });
      } else if (resourceType === 'Gallery') {
        await Gallery.findByIdAndUpdate(resourceId, { $inc: { views: 1 } });
      } else if (resourceType === 'Job') {
        await Job.findByIdAndUpdate(resourceId, { $inc: { views: 1 } });
      } else if (resourceType === 'Scheme') {
        await GovernmentScheme.findByIdAndUpdate(resourceId, { $inc: { views: 1 } });
      }
    } else if (eventType === 'SHARE') {
      if (resourceType === 'News') {
        await News.findByIdAndUpdate(resourceId, { $inc: { shares: 1 } });
      }
    }

    return { recorded: true };
  }

  /**
   * Aggregates content performance metrics for admin dashboards.
   */
  public static async getContentPerformance(
    resourceType: 'News' | 'Video' | 'Gallery' | 'Job' | 'Scheme',
    options: PerformanceFilterOptions,
  ) {
    const { fromDate, toDate, category, state, district, author } = options;

    const eventFilter: Record<string, unknown> = { resourceType };
    if (category) eventFilter.category = category;
    if (state) eventFilter.state = state;
    if (district) eventFilter.district = district;
    if (author) eventFilter.author = author;

    if (fromDate || toDate) {
      eventFilter.createdAt = {
        ...(fromDate ? { $gte: new Date(fromDate) } : {}),
        ...(toDate ? { $lte: new Date(toDate) } : {}),
      };
    }

    const [viewsCount, sharesCount, clicksCount, topItems] = await Promise.all([
      AnalyticsEvent.countDocuments({ ...eventFilter, eventType: 'VIEW' }),
      AnalyticsEvent.countDocuments({ ...eventFilter, eventType: 'SHARE' }),
      AnalyticsEvent.countDocuments({ ...eventFilter, eventType: 'CLICK' }),
      AnalyticsEvent.aggregate([
        { $match: { ...eventFilter, eventType: 'VIEW' } },
        { $group: { _id: '$resourceId', viewCount: { $sum: 1 } } },
        { $sort: { viewCount: -1 } },
        { $limit: 5 },
      ]),
    ]);

    return {
      resourceType,
      metrics: {
        totalViews: viewsCount,
        totalShares: sharesCount,
        totalClicks: clicksCount,
      },
      topContentIds: topItems.map((t) => ({ resourceId: t._id, views: t.viewCount })),
    };
  }

  /**
   * Aggregates author & reporter performance metrics for admin analytics.
   */
  public static async getAuthorPerformance(options: PerformanceFilterOptions) {
    const { fromDate, toDate } = options;

    const authors = await User.find({ isDeleted: false }).select(
      'firstName lastName displayName email role avatar',
    );

    const dateFilter: Record<string, unknown> = {};
    if (fromDate || toDate) {
      dateFilter.createdAt = {
        ...(fromDate ? { $gte: new Date(fromDate) } : {}),
        ...(toDate ? { $lte: new Date(toDate) } : {}),
      };
    }

    const results = await Promise.all(
      authors.map(async (author) => {
        const authorId = author._id;
        const [totalNews, publishedNews, rejectedNews, totalViewsRes] = await Promise.all([
          News.countDocuments({ author: authorId, ...dateFilter }),
          News.countDocuments({ author: authorId, status: 'PUBLISHED', ...dateFilter }),
          News.countDocuments({ author: authorId, status: 'REJECTED', ...dateFilter }),
          News.aggregate([
            { $match: { author: authorId } },
            { $group: { _id: null, totalViews: { $sum: '$views' } } },
          ]),
        ]);

        const totalViews = totalViewsRes[0]?.totalViews || 0;

        return {
          author: {
            _id: author._id,
            name: `${author.firstName} ${author.lastName}`.trim() || author.displayName,
            email: author.email,
            roles: author.roles,
          },
          metrics: {
            articlesCreated: totalNews,
            articlesPublished: publishedNews,
            articlesRejected: rejectedNews,
            totalViewsGenerated: totalViews,
            rejectionRate: totalNews > 0 ? ((rejectedNews / totalNews) * 100).toFixed(1) + '%' : '0%',
          },
        };
      }),
    );

    return results;
  }
}
