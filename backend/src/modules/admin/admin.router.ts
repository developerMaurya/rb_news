import { Router } from 'express';
import {
  // 1. Dashboard
  getAdminDashboard,
  getAdminDashboardStats,
  getAdminDashboardNewsStats,
  getAdminDashboardUserStats,
  getAdminDashboardReporterStats,
  getAdminDashboardSubAdminStats,
  getAdminRecentNews,
  getAdminActivityFeed,

  // 2. User Management
  getAdminUsers,
  getAdminUserById,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  updateAdminUserStatus,
  updateAdminUserRole,
  resetAdminUserPassword,

  // 3. Reporter Management
  getAdminReporters,
  getAdminReporterById,
  createAdminReporter,
  updateAdminReporter,
  deleteAdminReporter,
  updateAdminReporterStatus,
  updateAdminReporterRole,
  getAdminReporterNews,
  getAdminReporterPerformance,

  // 4. SubAdmin Management
  getAdminSubAdmins,
  getAdminSubAdminById,
  createAdminSubAdmin,
  updateAdminSubAdmin,
  deleteAdminSubAdmin,
  updateAdminSubAdminStatus,
  getAdminSubAdminReviews,
  getAdminSubAdminPerformance,

  // 5. News Management
  getAdminNews,
  getAdminNewsById,
  createAdminNews,
  updateAdminNews,
  deleteAdminNews,
  publishAdminNews,
  unpublishAdminNews,
  approveAdminNews,
  rejectAdminNews,
  featureAdminNews,
  unfeatureAdminNews,
  breakingAdminNews,
  unbreakingAdminNews,
  archiveAdminNews,
  getAdminPendingApprovalNews,

  // 6. News Review Workflow
  getAdminReviews,
  getAdminReviewById,
  getAdminNewsReviewHistory,
  requestAdminNewsChanges,
  getAdminNewsRejectedList,

  // 7. Category Management
  getAdminCategories,
  getAdminCategoryById,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  updateAdminCategoryStatus,
  updateAdminCategoryOrder,

  // 8. SubCategory Management
  getAdminSubCategories,
  getAdminSubCategoryById,
  createAdminSubCategory,
  updateAdminSubCategory,
  deleteAdminSubCategory,
  updateAdminSubCategoryStatus,
  updateAdminSubCategoryOrder,

  // 9. State & District Location Management
  getAdminStates,
  getAdminStateById,
  createAdminState,
  updateAdminState,
  deleteAdminState,
  getAdminStateDistricts,
  createAdminDistrict,
  updateAdminDistrict,
  deleteAdminDistrict,

  // 10. Tags Management
  getAdminTags,
  getAdminTagById,
  createAdminTag,
  updateAdminTag,
  deleteAdminTag,
  updateAdminTagStatus,

  // 11. Media Library Management
  getAdminMedia,
  getAdminMediaById,
  createAdminMedia,
  deleteAdminMedia,
  getAdminMediaImages,
  getAdminMediaVideos,
  uploadAdminMedia,
  deleteAdminMediaFile,

  // 12. Comments Governance
  getAdminComments,
  getAdminCommentById,
  deleteAdminComment,
  updateAdminCommentStatus,
  approveAdminComment,
  rejectAdminComment,

  // 13. Reports & Moderation
  getAdminReports,
  getAdminReportById,
  resolveAdminReport,
  rejectAdminReport,
  updateAdminReportStatus,
  getAdminReportStats,

  // 14. Notifications Dispatch
  getAdminNotifications,
  getAdminNotificationById,
  createAdminNotification,
  sendAdminNotification,
  markAdminNotificationRead,
  deleteAdminNotification,
  getAdminNotificationStats,

  // 15. Activity & Audit Trail
  getAdminActivityLogs,
  getAdminActivityLogById,
  getAdminAuditLogs,
  getAdminAuditLogById,
  getAdminActivityLogStats,

  // 16. Platform Analytics
  getAdminAnalytics,
  getAdminAnalyticsNews,
  getAdminAnalyticsUsers,
  getAdminAnalyticsReporters,
  getAdminAnalyticsViews,
  getAdminAnalyticsCategories,
  getAdminAnalyticsEngagement,
  getAdminAnalyticsTopNews,

  // 17. Admin Profile & Security
  getAdminProfile,
  updateAdminProfile,
  updateAdminPassword,
  uploadAdminAvatar,
  deleteAdminAvatar,
} from './admin.controller';
import { authenticate } from '../../middleware/auth.middleware';

/**
 * Complete Executive & Editorial Admin Router
 * Exposes 17 modules and 129 REST endpoints under /api/v1/admin
 */
export const adminRouter = Router();

// --- 1. Dashboard Routes (8 Endpoints) ---
adminRouter.get('/dashboard', authenticate, getAdminDashboard);
adminRouter.get('/dashboard/stats', authenticate, getAdminDashboardStats);
adminRouter.get('/dashboard/news-stats', authenticate, getAdminDashboardNewsStats);
adminRouter.get('/dashboard/user-stats', authenticate, getAdminDashboardUserStats);
adminRouter.get('/dashboard/reporter-stats', authenticate, getAdminDashboardReporterStats);
adminRouter.get('/dashboard/subadmin-stats', authenticate, getAdminDashboardSubAdminStats);
adminRouter.get('/dashboard/recent-news', authenticate, getAdminRecentNews);
adminRouter.get('/dashboard/activity', authenticate, getAdminActivityFeed);

// --- 2. User Management Routes (8 Endpoints) ---
adminRouter.get('/users', authenticate, getAdminUsers);
adminRouter.get('/users/:id', authenticate, getAdminUserById);
adminRouter.post('/users', authenticate, createAdminUser);
adminRouter.put('/users/:id', authenticate, updateAdminUser);
adminRouter.delete('/users/:id', authenticate, deleteAdminUser);
adminRouter.put('/users/:id/status', authenticate, updateAdminUserStatus);
adminRouter.put('/users/:id/role', authenticate, updateAdminUserRole);
adminRouter.post('/users/:id/reset-password', authenticate, resetAdminUserPassword);

// --- 3. Reporter Management Routes (9 Endpoints) ---
adminRouter.get('/reporters', authenticate, getAdminReporters);
adminRouter.get('/reporters/:id', authenticate, getAdminReporterById);
adminRouter.post('/reporters', authenticate, createAdminReporter);
adminRouter.put('/reporters/:id', authenticate, updateAdminReporter);
adminRouter.delete('/reporters/:id', authenticate, deleteAdminReporter);
adminRouter.put('/reporters/:id/status', authenticate, updateAdminReporterStatus);
adminRouter.put('/reporters/:id/role', authenticate, updateAdminReporterRole);
adminRouter.get('/reporters/:id/news', authenticate, getAdminReporterNews);
adminRouter.get('/reporters/:id/performance', authenticate, getAdminReporterPerformance);

// --- 4. SubAdmin Management Routes (8 Endpoints) ---
adminRouter.get('/subadmins', authenticate, getAdminSubAdmins);
adminRouter.get('/subadmins/:id', authenticate, getAdminSubAdminById);
adminRouter.post('/subadmins', authenticate, createAdminSubAdmin);
adminRouter.put('/subadmins/:id', authenticate, updateAdminSubAdmin);
adminRouter.delete('/subadmins/:id', authenticate, deleteAdminSubAdmin);
adminRouter.put('/subadmins/:id/status', authenticate, updateAdminSubAdminStatus);
adminRouter.get('/subadmins/:id/reviews', authenticate, getAdminSubAdminReviews);
adminRouter.get('/subadmins/:id/performance', authenticate, getAdminSubAdminPerformance);

// --- 5. News Management Routes (15 Endpoints) ---
adminRouter.get('/news/pending-approval', authenticate, getAdminPendingApprovalNews);
adminRouter.get('/news', authenticate, getAdminNews);
adminRouter.get('/news/:id', authenticate, getAdminNewsById);
adminRouter.post('/news', authenticate, createAdminNews);
adminRouter.put('/news/:id', authenticate, updateAdminNews);
adminRouter.delete('/news/:id', authenticate, deleteAdminNews);
adminRouter.post('/news/:id/publish', authenticate, publishAdminNews);
adminRouter.post('/news/:id/unpublish', authenticate, unpublishAdminNews);
adminRouter.post('/news/:id/approve', authenticate, approveAdminNews);
adminRouter.post('/news/:id/reject', authenticate, rejectAdminNews);
adminRouter.post('/news/:id/feature', authenticate, featureAdminNews);
adminRouter.post('/news/:id/unfeature', authenticate, unfeatureAdminNews);
adminRouter.post('/news/:id/breaking', authenticate, breakingAdminNews);
adminRouter.post('/news/:id/unbreaking', authenticate, unbreakingAdminNews);
adminRouter.post('/news/:id/archive', authenticate, archiveAdminNews);

// --- 6. News Review Workflow Routes (8 Endpoints) ---
adminRouter.get('/reviews', authenticate, getAdminReviews);
adminRouter.get('/reviews/:id', authenticate, getAdminReviewById);
adminRouter.get('/news/:id/review-history', authenticate, getAdminNewsReviewHistory);
adminRouter.post('/news/:id/request-changes', authenticate, requestAdminNewsChanges);
adminRouter.get('/news-workflow/pending-approval', authenticate, getAdminPendingApprovalNews);
adminRouter.get('/news-workflow/rejected', authenticate, getAdminNewsRejectedList);

// --- 7. Category Management Routes (7 Endpoints) ---
adminRouter.get('/categories', getAdminCategories);
adminRouter.get('/categories/:id', getAdminCategoryById);
adminRouter.post('/categories', authenticate, createAdminCategory);
adminRouter.put('/categories/:id', authenticate, updateAdminCategory);
adminRouter.delete('/categories/:id', authenticate, deleteAdminCategory);
adminRouter.put('/categories/:id/status', authenticate, updateAdminCategoryStatus);
adminRouter.put('/categories/:id/order', authenticate, updateAdminCategoryOrder);

// --- 8. SubCategory Management Routes (7 Endpoints) ---
adminRouter.get('/subcategories', getAdminSubCategories);
adminRouter.get('/subcategories/:id', getAdminSubCategoryById);
adminRouter.post('/subcategories', authenticate, createAdminSubCategory);
adminRouter.put('/subcategories/:id', authenticate, updateAdminSubCategory);
adminRouter.delete('/subcategories/:id', authenticate, deleteAdminSubCategory);
adminRouter.put('/subcategories/:id/status', authenticate, updateAdminSubCategoryStatus);
adminRouter.put('/subcategories/:id/order', authenticate, updateAdminSubCategoryOrder);

// --- 9. State & District Management Routes (8 Endpoints) ---
adminRouter.get('/states', getAdminStates);
adminRouter.get('/states/:id', getAdminStateById);
adminRouter.post('/states', authenticate, createAdminState);
adminRouter.put('/states/:id', authenticate, updateAdminState);
adminRouter.delete('/states/:id', authenticate, deleteAdminState);
adminRouter.get('/states/:id/districts', getAdminStateDistricts);
adminRouter.post('/districts', authenticate, createAdminDistrict);
adminRouter.put('/districts/:id', authenticate, updateAdminDistrict);
adminRouter.delete('/districts/:id', authenticate, deleteAdminDistrict);

// --- 10. Tags Management Routes (6 Endpoints) ---
adminRouter.get('/tags', getAdminTags);
adminRouter.get('/tags/:id', getAdminTagById);
adminRouter.post('/tags', authenticate, createAdminTag);
adminRouter.put('/tags/:id', authenticate, updateAdminTag);
adminRouter.delete('/tags/:id', authenticate, deleteAdminTag);
adminRouter.put('/tags/:id/status', authenticate, updateAdminTagStatus);

// --- 11. Media Library Routes (8 Endpoints) ---
adminRouter.get('/media/images', authenticate, getAdminMediaImages);
adminRouter.get('/media/videos', authenticate, getAdminMediaVideos);
adminRouter.get('/media', authenticate, getAdminMedia);
adminRouter.get('/media/:id', authenticate, getAdminMediaById);
adminRouter.post('/media', authenticate, createAdminMedia);
adminRouter.delete('/media/:id', authenticate, deleteAdminMedia);
adminRouter.post('/media/upload', authenticate, uploadAdminMedia);
adminRouter.delete('/media/:id/file', authenticate, deleteAdminMediaFile);

// --- 12. Comments Governance Routes (6 Endpoints) ---
adminRouter.get('/comments', authenticate, getAdminComments);
adminRouter.get('/comments/:id', authenticate, getAdminCommentById);
adminRouter.delete('/comments/:id', authenticate, deleteAdminComment);
adminRouter.put('/comments/:id/status', authenticate, updateAdminCommentStatus);
adminRouter.post('/comments/:id/approve', authenticate, approveAdminComment);
adminRouter.post('/comments/:id/reject', authenticate, rejectAdminComment);

// --- 13. Reports & Moderation Routes (6 Endpoints) ---
adminRouter.get('/reports/stats', authenticate, getAdminReportStats);
adminRouter.get('/reports', authenticate, getAdminReports);
adminRouter.get('/reports/:id', authenticate, getAdminReportById);
adminRouter.post('/reports/:id/resolve', authenticate, resolveAdminReport);
adminRouter.post('/reports/:id/reject', authenticate, rejectAdminReport);
adminRouter.put('/reports/:id/status', authenticate, updateAdminReportStatus);

// --- 14. Notifications Dispatch Routes (7 Endpoints) ---
adminRouter.get('/notifications/stats', authenticate, getAdminNotificationStats);
adminRouter.get('/notifications', authenticate, getAdminNotifications);
adminRouter.get('/notifications/:id', authenticate, getAdminNotificationById);
adminRouter.post('/notifications', authenticate, createAdminNotification);
adminRouter.post('/notifications/send', authenticate, sendAdminNotification);
adminRouter.put('/notifications/:id/read', authenticate, markAdminNotificationRead);
adminRouter.delete('/notifications/:id', authenticate, deleteAdminNotification);

// --- 15. Activity & Audit Trail Routes (5 Endpoints) ---
adminRouter.get('/activity-logs/stats', authenticate, getAdminActivityLogStats);
adminRouter.get('/activity-logs', authenticate, getAdminActivityLogs);
adminRouter.get('/activity-logs/:id', authenticate, getAdminActivityLogById);
adminRouter.get('/audit-logs', authenticate, getAdminAuditLogs);
adminRouter.get('/audit-logs/:id', authenticate, getAdminAuditLogById);

// --- 16. Platform Analytics Routes (8 Endpoints) ---
adminRouter.get('/analytics/news', authenticate, getAdminAnalyticsNews);
adminRouter.get('/analytics/users', authenticate, getAdminAnalyticsUsers);
adminRouter.get('/analytics/reporters', authenticate, getAdminAnalyticsReporters);
adminRouter.get('/analytics/views', authenticate, getAdminAnalyticsViews);
adminRouter.get('/analytics/categories', authenticate, getAdminAnalyticsCategories);
adminRouter.get('/analytics/engagement', authenticate, getAdminAnalyticsEngagement);
adminRouter.get('/analytics/top-news', authenticate, getAdminAnalyticsTopNews);
adminRouter.get('/analytics', authenticate, getAdminAnalytics);

// --- 17. Admin Profile & Security Routes (5 Endpoints) ---
adminRouter.get('/profile', authenticate, getAdminProfile);
adminRouter.put('/profile', authenticate, updateAdminProfile);
adminRouter.put('/profile/password', authenticate, updateAdminPassword);
adminRouter.post('/profile/avatar', authenticate, uploadAdminAvatar);
adminRouter.delete('/profile/avatar', authenticate, deleteAdminAvatar);
