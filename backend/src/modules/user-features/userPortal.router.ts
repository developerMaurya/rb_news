import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import {
  getUserDashboard,
  getUserProfile,
  updateUserProfile,
  saveNewsArticle,
  removeSavedNewsArticle,
  getSavedNewsList,
  toggleNewsLike,
  addUserComment,
  getMyCommentsList,
  deleteUserComment,
  addReadingHistory,
  getReadingHistoryList,
  clearReadingHistory,
  followTarget,
  unfollowTarget,
  getMyFollowingList,
  getUserNotifications,
  markNotificationsRead,
  getUserSettings,
  updateUserSettings,
  getUserCategoryPreferences,
  updateUserCategoryPreferences,
  getUserPlans,
  purchaseUserPlan,
  submitUserNewsRequest,
  getUserNewsRequests,
} from './userPortal.controller';

export const userPortalRouter = Router();

// All user portal routes require authentication
userPortalRouter.use(authenticate);

// 1. Dashboard
userPortalRouter.post('/dashboard', getUserDashboard);
userPortalRouter.get('/dashboard', getUserDashboard);

// 2. Profile
userPortalRouter.get('/profile', getUserProfile);
userPortalRouter.put('/profile', updateUserProfile);

// 3. Saved / Bookmark News
userPortalRouter.post('/saved-news', saveNewsArticle);
userPortalRouter.delete('/saved-news', removeSavedNewsArticle);
userPortalRouter.post('/saved-news/list', getSavedNewsList);
userPortalRouter.get('/saved-news/list', getSavedNewsList);

// 4. Like / Unlike News
userPortalRouter.post('/news/like', toggleNewsLike);

// 5. Comments
userPortalRouter.post('/comments', addUserComment);
userPortalRouter.post('/comments/list', getMyCommentsList);
userPortalRouter.get('/comments/list', getMyCommentsList);
userPortalRouter.delete('/comments', deleteUserComment);

// 6. Reading History
userPortalRouter.post('/history', addReadingHistory);
userPortalRouter.post('/history/list', getReadingHistoryList);
userPortalRouter.get('/history/list', getReadingHistoryList);
userPortalRouter.delete('/history', clearReadingHistory);

// 7. Following
userPortalRouter.post('/follow', followTarget);
userPortalRouter.post('/unfollow', unfollowTarget);
userPortalRouter.get('/following', getMyFollowingList);

// 8. Notifications
userPortalRouter.post('/notifications', getUserNotifications);
userPortalRouter.get('/notifications', getUserNotifications);
userPortalRouter.post('/notifications/read', markNotificationsRead);

// 9. Settings & Category Preferences
userPortalRouter.get('/settings', getUserSettings);
userPortalRouter.put('/settings', updateUserSettings);
userPortalRouter.get('/categories', getUserCategoryPreferences);
userPortalRouter.post('/category-preferences', updateUserCategoryPreferences);

// 10. Subscription Plans
userPortalRouter.get('/plans', getUserPlans);
userPortalRouter.post('/plans', getUserPlans);
userPortalRouter.post('/purchase-plan', purchaseUserPlan);

// 11. User News Requests (Citizen Journalism)
userPortalRouter.post('/news-request', submitUserNewsRequest);
userPortalRouter.get('/news-requests', getUserNewsRequests);
userPortalRouter.post('/news-requests', getUserNewsRequests);
