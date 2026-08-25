import { Router } from 'express';
import {
  getReporterDashboard,
  getReporterNews,
  getReporterNewsById,
  createReporterNews,
  updateReporterNews,
  deleteReporterNews,
  submitReporterNews,
  cancelSubmitReporterNews,
  testReporterNews,
  getReporterNewsTestResult,
  attachReporterNewsMedia,
  detachReporterNewsMedia,
  getReporterNewsReviews,
  getReporterNewsStatus,
} from './reporter.controller';
import { authenticate } from '../../middleware/auth.middleware';

/**
 * Reporter Router
 * Endpoints for Reporters to draft, test, edit, and submit news for SubAdmin review.
 * Protected by authentication.
 */
export const reporterRouter = Router();

// 1. Reporter Dashboard Overview & Analytics
reporterRouter.get('/dashboard', authenticate, getReporterDashboard);

// 2. List & Query Reporter's Own News Articles
reporterRouter.get('/news', authenticate, getReporterNews);

// 3. Get Details of a Specific Reporter News Article
reporterRouter.get('/news/:id', authenticate, getReporterNewsById);

// 4. Create New News Draft Article
reporterRouter.post('/news', authenticate, createReporterNews);

// 5. Update Existing News Draft Article / Addressed Changes
reporterRouter.put('/news/:id', authenticate, updateReporterNews);

// 6. Delete Draft News Article
reporterRouter.delete('/news/:id', authenticate, deleteReporterNews);

// 7. Submit News Article for SubAdmin Review
reporterRouter.post('/news/:id/submit', authenticate, submitReporterNews);

// 8. Cancel Submission & Revert Article Back to DRAFT
reporterRouter.post('/news/:id/cancel-submit', authenticate, cancelSubmitReporterNews);

// 9. Run Automated Validation Test on News Article
reporterRouter.post('/news/:id/test', authenticate, testReporterNews);

// 10. Fetch Automated Test Validation Results
reporterRouter.get('/news/:id/test-result', authenticate, getReporterNewsTestResult);

// 11. Attach Media Asset to News Article
reporterRouter.post('/news/:id/media', authenticate, attachReporterNewsMedia);

// 12. Detach Media Asset from News Article
reporterRouter.delete('/news/:id/media/:mediaId', authenticate, detachReporterNewsMedia);

// 13. Get Editorial Review History & Feedback for Article
reporterRouter.get('/news/:id/reviews', authenticate, getReporterNewsReviews);

// 14. Get Current Publishing Status & Editorial Notes
reporterRouter.get('/news/:id/status', authenticate, getReporterNewsStatus);
