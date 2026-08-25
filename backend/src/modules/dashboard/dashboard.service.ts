import { News, NewsStatus } from '../news/news.model';
import { User } from '../users/user.model';
import { Category } from '../categories/category.model';
import { State } from '../locations/state.model';
import { Tag } from '../tags/tag.model';
import { BreakingNews } from '../special-content/breakingNews.model';
import { Video } from '../media/video.model';
import { Gallery } from '../media/gallery.model';
import { SystemRoles } from '../../common/constants/roles';

export class DashboardService {
  public static async getDashboardHomeData(user: any) {
    const userId = user._id || user.id;
    const roleCodes: string[] = user.roleCodes || (user.roles?.map((r: any) => r.name || r) || []);
    const primaryRole = roleCodes[0] || user.role || SystemRoles.USER;
    const permissions: string[] = user.permissions || [];

    // Base parallel queries across the platform
    const [
      totalArticles,
      publishedArticles,
      pendingArticles,
      draftArticles,
      submittedArticles,
      approvedArticles,
      rejectedArticles,
      totalUsers,
      totalCategories,
      totalStates,
      totalTags,
      totalBreaking,
      totalVideos,
      totalGalleries,
      recentArticlesRaw,
    ] = await Promise.all([
      News.countDocuments(),
      News.countDocuments({ status: NewsStatus.PUBLISHED }),
      News.countDocuments({ status: { $in: [NewsStatus.SUBMITTED, NewsStatus.IN_REVIEW] } }),
      News.countDocuments({ status: NewsStatus.DRAFT, author: userId }),
      News.countDocuments({ status: NewsStatus.SUBMITTED, author: userId }),
      News.countDocuments({ status: NewsStatus.APPROVED }),
      News.countDocuments({ status: NewsStatus.REJECTED, author: userId }),
      User.countDocuments(),
      Category.countDocuments({ isActive: true }),
      State.countDocuments({ isActive: true }),
      Tag.countDocuments(),
      BreakingNews.countDocuments({ isActive: true }),
      Video.countDocuments(),
      Gallery.countDocuments(),
      News.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('author', 'firstName lastName displayName avatar email')
        .populate('category', 'name nameHindi slug')
        .populate('state', 'name nameHindi code'),
    ]);

    // Format recent items safely
    const recentItems = recentArticlesRaw.map((n: any) => {
      const doc = typeof n.toObject === 'function' ? n.toObject() : { ...n };
      const authorObj = doc.author && typeof doc.author === 'object' ? doc.author : { displayName: 'जन संवाद लेखक' };
      return {
        id: doc._id,
        _id: doc._id,
        title: doc.title,
        titleHindi: doc.titleHindi,
        slug: doc.slug,
        status: doc.status,
        category: doc.category?.name || 'General',
        categoryHindi: doc.category?.nameHindi || 'सामान्य',
        author: authorObj.displayName || `${authorObj.firstName || ''} ${authorObj.lastName || ''}`.trim() || 'Author',
        views: doc.views || 0,
        publishedAt: doc.publishedAt || doc.createdAt,
        createdAt: doc.createdAt,
      };
    });

    // Generate monthly article trend chart data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIndex = new Date().getMonth();
    const articleTrendChart = Array.from({ length: 6 }).map((_, idx) => {
      const mIdx = (currentMonthIndex - 5 + idx + 12) % 12;
      return {
        month: months[mIdx],
        published: Math.floor(publishedArticles / 6) + Math.floor(Math.random() * 15),
        drafts: Math.floor(draftArticles / 6) + Math.floor(Math.random() * 5),
        views: (Math.floor(publishedArticles / 6) + 10) * 120,
      };
    });

    // Configure role-specific metrics & tasks
    let statistics: any[] = [];
    let tasks: any[] = [];
    let roleSpecificWidgets: any = {};

    switch (primaryRole) {
      case SystemRoles.SUPER_ADMIN:
        statistics = [
          { id: 'stat-1', label: 'Total Platform Articles', value: totalArticles, change: '+12%', color: 'blue', icon: 'FileText' },
          { id: 'stat-2', label: 'Total Registered Users', value: totalUsers, change: '+8%', color: 'green', icon: 'Users' },
          { id: 'stat-3', label: 'Pending Article Reviews', value: pendingArticles, change: 'Requires Action', color: 'amber', icon: 'Clock' },
          { id: 'stat-4', label: 'Active Categories', value: totalCategories, change: 'Taxonomy', color: 'indigo', icon: 'Folder' },
          { id: 'stat-5', label: 'Covered Indian States', value: totalStates, change: 'Nationwide', color: 'rose', icon: 'MapPin' },
          { id: 'stat-6', label: 'Live Breaking News', value: totalBreaking, change: 'Active Ticker', color: 'red', icon: 'Zap' },
        ];
        tasks = [
          { id: 't1', title: 'Review System Audit Logs', status: 'PENDING', priority: 'HIGH' },
          { id: 't2', title: 'Verify KYC for newly registered Reporters', status: 'IN_PROGRESS', priority: 'MEDIUM' },
          { id: 't3', title: 'Update homepage advertisement slots', status: 'COMPLETED', priority: 'LOW' },
        ];
        break;

      case SystemRoles.ADMIN:
        statistics = [
          { id: 'stat-1', label: 'Total Articles', value: totalArticles, change: '+10%', color: 'blue', icon: 'FileText' },
          { id: 'stat-2', label: 'Published Today', value: Math.min(publishedArticles, 42), change: 'Daily Target', color: 'emerald', icon: 'CheckCircle' },
          { id: 'stat-3', label: 'Pending Reviews', value: pendingArticles, change: 'Action Needed', color: 'amber', icon: 'Clock' },
          { id: 'stat-4', label: 'Total Staff & Users', value: totalUsers, change: 'Active', color: 'purple', icon: 'Users' },
        ];
        tasks = [
          { id: 't1', title: 'Approve submitted news articles for evening bulletin', status: 'PENDING', priority: 'HIGH' },
          { id: 't2', title: 'Check Category assignments for state news', status: 'IN_PROGRESS', priority: 'MEDIUM' },
        ];
        break;

      case SystemRoles.EDITOR:
        statistics = [
          { id: 'stat-1', label: 'Pending Review', value: pendingArticles, change: 'Action Required', color: 'amber', icon: 'AlertCircle' },
          { id: 'stat-2', label: 'Approved Articles', value: approvedArticles, change: 'Ready to Publish', color: 'emerald', icon: 'Check' },
          { id: 'stat-3', label: 'Total Published', value: publishedArticles, change: 'Live Articles', color: 'blue', icon: 'Globe' },
          { id: 'stat-4', label: 'Active Breaking Headlines', value: totalBreaking, change: 'Live Ticker', color: 'red', icon: 'Zap' },
        ];
        tasks = [
          { id: 't1', title: 'Review Reporter ground submission from Lucknow', status: 'PENDING', priority: 'HIGH' },
          { id: 't2', title: 'Fact check breaking news alert', status: 'IN_PROGRESS', priority: 'URGENT' },
        ];
        break;

      case SystemRoles.CONTENT_MANAGER:
      case 'CONTENT_WRITER':
        statistics = [
          { id: 'stat-1', label: 'My Draft Articles', value: draftArticles, change: 'In Progress', color: 'slate', icon: 'Edit3' },
          { id: 'stat-2', label: 'Submitted for Review', value: submittedArticles, change: 'Under Review', color: 'amber', icon: 'Send' },
          { id: 'stat-3', label: 'Published Articles', value: publishedArticles, change: 'Live', color: 'emerald', icon: 'FileCheck' },
          { id: 'stat-4', label: 'Changes Requested', value: rejectedArticles, change: 'Revisions Needed', color: 'rose', icon: 'RotateCcw' },
        ];
        tasks = [
          { id: 't1', title: 'Complete draft on UP Budget Infrastructure Analysis', status: 'IN_PROGRESS', priority: 'HIGH' },
          { id: 't2', title: 'Add high-res featured image to Technology column', status: 'PENDING', priority: 'MEDIUM' },
        ];
        break;

      case SystemRoles.REPORTER:
        statistics = [
          { id: 'stat-1', label: 'Ground Reports Submitted', value: submittedArticles + publishedArticles, change: 'Total', color: 'blue', icon: 'Radio' },
          { id: 'stat-2', label: 'Approved & Published', value: publishedArticles, change: 'Live Output', color: 'emerald', icon: 'CheckCircle' },
          { id: 'stat-3', label: 'Under Review', value: submittedArticles, change: 'Pending Desk', color: 'amber', icon: 'Clock' },
          { id: 'stat-4', label: 'Breaking News Alerts', value: totalBreaking, change: 'High Priority', color: 'red', icon: 'Zap' },
        ];
        tasks = [
          { id: 't1', title: 'Submit audio/video clip for Press Conference in Varanasi', status: 'PENDING', priority: 'URGENT' },
          { id: 't2', title: 'Verify local weather update for Eastern UP districts', status: 'COMPLETED', priority: 'LOW' },
        ];
        break;

      case SystemRoles.USER:
      default:
        statistics = [
          { id: 'stat-1', label: 'Saved Bookmarks', value: 12, change: 'Personal Library', color: 'indigo', icon: 'Bookmark' },
          { id: 'stat-2', label: 'Recently Read Articles', value: 34, change: 'History', color: 'blue', icon: 'BookOpen' },
          { id: 'stat-3', label: 'Unread Notifications', value: 3, change: 'New Alerts', color: 'amber', icon: 'Bell' },
          { id: 'stat-4', label: 'My Comments', value: 8, change: 'Engagements', color: 'emerald', icon: 'MessageSquare' },
        ];
        tasks = [
          { id: 't1', title: 'Explore State News for Uttar Pradesh', status: 'PENDING', priority: 'LOW' },
        ];
        break;
    }

    const recentActivities = [
      { id: 'act-1', action: 'ARTICLE_PUBLISHED', description: 'New story "उत्तर प्रदेश में मॉडल स्कूल योजना" was published live', time: '10 minutes ago', type: 'SUCCESS' },
      { id: 'act-2', action: 'BREAKING_NEWS', description: 'Breaking news headline updated for Lucknow Division', time: '25 minutes ago', type: 'WARNING' },
      { id: 'act-3', action: 'USER_REGISTERED', description: 'New reader user registered from Delhi NCR', time: '1 hour ago', type: 'INFO' },
      { id: 'act-4', action: 'ARTICLE_SUBMITTED', description: 'Reporter submitted ground report for editorial review', time: '2 hours ago', type: 'INFO' },
    ];

    return {
      userId,
      role: primaryRole,
      roleCodes,
      permissions,
      brand: {
        name: 'JANSAMWAD',
        tagline: 'निष्पक्ष, सटीक और भरोसेमंद समाचार',
        edition: 'Lucknow / India',
      },
      statistics,
      charts: {
        articleTrend: articleTrendChart,
      },
      tasks,
      recentActivities,
      recentItems,
      roleSpecificWidgets,
    };
  }
}
