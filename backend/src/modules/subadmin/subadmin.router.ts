import { Router } from 'express';
import {
  getSubAdminDashboard,
  getSubAdminNews,
  getSubAdminNewsById,
  postSubAdminNewsReview,
  updateSubAdminNews,
  testSubAdminNews,
  getSubAdminNewsTestResult,
  approveSubAdminNews,
  rejectSubAdminNews,
  requestChangesSubAdminNews,
  cancelReviewSubAdminNews,
  getSubAdminReviews,
  getSubAdminReviewById,
  getSubAdminReporters,
  getSubAdminComments,
  deleteSubAdminComment,
  getSubAdminReports,
} from './subadmin.controller';
import { authenticate } from '../../middleware/auth.middleware';

/**
 * SubAdmin Router
 * Review, Testing, Modification, Approval, and Moderation Endpoints for SubAdmins.
 * SubAdmin approval marks articles as APPROVED (ready for Admin publishing).
 */
export const subadminRouter = Router();

// 1. SubAdmin Dashboard Metrics & Analytics Overview
subadminRouter.get('/dashboard', authenticate, getSubAdminDashboard);

// 2. List News Pending Review / In Review / Moderation
subadminRouter.get('/news', authenticate, getSubAdminNews);

// 3. Get Full Details of Article Submitted for Review
subadminRouter.get('/news/:id', authenticate, getSubAdminNewsById);

// 4. Submit Formal Review (Status: APPROVED, REJECTED, CHANGES_REQUESTED, IN_REVIEW)
subadminRouter.post('/news/:id/review', authenticate, postSubAdminNewsReview);

// 5. Edit Submitted News Article directly before approval
subadminRouter.put('/news/:id', authenticate, updateSubAdminNews);

// 6. Run Automated Testing Engine on Submitted Article
subadminRouter.post('/news/:id/test', authenticate, testSubAdminNews);

// 7. Get Automated Test Validation Results for Article
subadminRouter.get('/news/:id/test-result', authenticate, getSubAdminNewsTestResult);

// 8. Approve News Article (Marks as APPROVED - ready for Admin publishing)
subadminRouter.post('/news/:id/approve', authenticate, approveSubAdminNews);

// 9. Reject Submitted News Article
subadminRouter.post('/news/:id/reject', authenticate, rejectSubAdminNews);

// 10. Request Changes from Reporter for Article
subadminRouter.post('/news/:id/request-changes', authenticate, requestChangesSubAdminNews);

// 11. Cancel Ongoing Review Session
subadminRouter.post('/news/:id/cancel-review', authenticate, cancelReviewSubAdminNews);

// 12. List All Review Log History Entries
subadminRouter.get('/reviews', authenticate, getSubAdminReviews);

// 13. Get Single Review Log Entry Details
subadminRouter.get('/reviews/:id', authenticate, getSubAdminReviewById);

// 14. List Active Reporters Overview
subadminRouter.get('/reporters', authenticate, getSubAdminReporters);

// 15. List Public Comments for Moderation
subadminRouter.get('/comments', authenticate, getSubAdminComments);

// 16. Moderate / Delete Inappropriate Public Comment
subadminRouter.delete('/comments/:id', authenticate, deleteSubAdminComment);

// 17. Generate Editorial Moderation Reports
subadminRouter.get('/reports', authenticate, getSubAdminReports);
