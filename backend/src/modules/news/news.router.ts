import { Router } from 'express';
import {
  getNews,
  getNewsById,
  getNewsBySlug,
  createNewsDraft,
  updateNews,
  submitNews,
  reviewNews,
  approveNews,
  rejectNews,
  publishNews,
  unpublishNews,
  archiveNews,
  deleteNews,
  incrementViews,
  getNewsRevisions,
} from './news.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';
import { createNewsSchema, updateNewsSchema, rejectNewsSchema, reviewNewsSchema } from './news.schema';

export const newsRouter = Router();

/**
 * -----------------------------------------------------------------------------
 * NEWS MODULE ROUTE REGISTRY WITH DETAILED EXPLANATORY COMMENTS
 * -----------------------------------------------------------------------------
 * This router exposes public, user, mobile, and administrative endpoints for:
 * 1. Fetching News Lists & Filters (POST /all, /list, /query)
 * 2. Fetching Single News Article Detail BY SLUG or BY ID (POST /detail, /by-slug, /by-id)
 * 3. News Editorial Workflow (Create, Edit, Submit, Review, Approve, Publish, Reject, Archive, Delete)
 * 4. Reader Metrics (Increment View Count)
 * -----------------------------------------------------------------------------
 */

// =============================================================================
// SECTION 1: NEWS LISTING & FILTER ENDPOINTS (Body-Payload Driven)
// =============================================================================

/**
 * @route   POST /api/v1/news/all
 * @route   POST /api/v1/news/list
 * @route   POST /api/v1/news/query
 * @route   POST /api/v1/news/
 * @desc    Fetch paginated list of news articles with dynamic filters.
 * @body    { category, state, district, status, search, limit, page }
 * @access  Public (Optional JWT Token for personalized feed)
 */
newsRouter.post('/', optionalAuthenticate, getNews);
newsRouter.post('/all', optionalAuthenticate, getNews);
newsRouter.post('/list', optionalAuthenticate, getNews);
newsRouter.post('/query', optionalAuthenticate, getNews);
newsRouter.get('/', optionalAuthenticate, getNews);


// =============================================================================
// SECTION 2: SINGLE NEWS ARTICLE DETAIL ENDPOINTS (BY SLUG & BY ID)
// =============================================================================

/**
 * @route   POST /api/v1/news/detail
 * @route   POST /api/v1/news/by-slug
 * @route   POST /api/v1/news/slug
 * @route   GET  /api/v1/news/by-slug/:slug
 * @desc    Fetch full news article details using article SLUG or ID from Request Body.
 *          This allows mobile apps and web frontends to fetch complete article data
 *          (Title, Content, Author, Category, State, Featured Image, Views) without mandatory URL params.
 * @body    { "slug": "varanasi-smart-city-news" } OR { "id": "66c123456789" }
 * @access  Public
 */
newsRouter.post('/detail', optionalAuthenticate, getNewsBySlug);
newsRouter.post('/by-slug', optionalAuthenticate, getNewsBySlug);
newsRouter.post('/slug', optionalAuthenticate, getNewsBySlug);
newsRouter.get('/by-slug/:slug', optionalAuthenticate, getNewsBySlug);

/**
 * @route   POST /api/v1/news/details
 * @route   POST /api/v1/news/by-id
 * @route   GET  /api/v1/news/by-id/:id
 * @desc    Fetch full news article details specifically using MongoDB _id from Request Body or URL Param.
 * @body    { "id": "66c123456789" }
 * @access  Public
 */
newsRouter.post('/details', optionalAuthenticate, getNewsById);
newsRouter.post('/by-id', optionalAuthenticate, getNewsById);
newsRouter.get('/by-id/:id', optionalAuthenticate, getNewsById);


// =============================================================================
// SECTION 3: REPORTER & STAFF NEWS CREATION & EDITING
// =============================================================================

/**
 * @route   POST /api/v1/news/create
 * @desc    Create a new news draft article in DRAFT state.
 * @body    { title, content, category, state, district, featuredImage, isBreaking, isFeatured }
 * @access  Authenticated (Requires 'news.create' permission)
 */
newsRouter.post(
  '/create',
  authenticate,
  requirePermission('news.create'),
  validateRequest(createNewsSchema),
  createNewsDraft,
);

/**
 * @route   POST /api/v1/news/update
 * @desc    Update an existing news article and record revision history.
 * @body    { id, title, content, category, state, district, featuredImage, changeSummary }
 * @access  Authenticated (Requires 'news.update' permission or article ownership)
 */
newsRouter.post(
  '/update',
  authenticate,
  requirePermission('news.update'),
  validateRequest(updateNewsSchema),
  updateNews,
);


// =============================================================================
// SECTION 4: EDITORIAL WORKFLOW & STATUS TRANSITION ENDPOINTS
// =============================================================================

/**
 * @route   POST /api/v1/news/submit
 * @desc    Submit a draft news article for SubAdmin editorial review.
 * @body    { "id": "66c123456789" }
 * @access  Authenticated (Requires 'news.submit' permission)
 */
newsRouter.post('/submit', authenticate, requirePermission('news.submit'), submitNews);

/**
 * @route   POST /api/v1/news/review
 * @desc    Move submitted article into IN_REVIEW state with editor notes.
 * @body    { "id": "66c123456789", "editorNotes": "Reviewing content" }
 * @access  Authenticated (Requires 'news.review' permission)
 */
newsRouter.post('/review', authenticate, requirePermission('news.review'), validateRequest(reviewNewsSchema), reviewNews);

/**
 * @route   POST /api/v1/news/approve
 * @desc    Approve article by SubAdmin (marks status as APPROVED, ready for Admin publishing).
 * @body    { "id": "66c123456789" }
 * @access  Authenticated (Requires 'news.approve' permission)
 */
newsRouter.post('/approve', authenticate, requirePermission('news.approve'), approveNews);

/**
 * @route   POST /api/v1/news/reject
 * @desc    Reject news article with a required rejection reason.
 * @body    { "id": "66c123456789", "reason": "Content guidelines violation" }
 * @access  Authenticated (Requires 'news.reject' permission)
 */
newsRouter.post('/reject', authenticate, requirePermission('news.reject'), validateRequest(rejectNewsSchema), rejectNews);

/**
 * @route   POST /api/v1/news/publish
 * @desc    Perform final live publishing of APPROVED news article by Admin.
 *          Triggers FCM Push Notifications to subscribers.
 * @body    { "id": "66c123456789" }
 * @access  Authenticated (Requires 'news.publish' permission)
 */
newsRouter.post('/publish', authenticate, requirePermission('news.publish'), publishNews);

/**
 * @route   POST /api/v1/news/unpublish
 * @desc    Unpublish live article and revert status back to APPROVED state.
 * @body    { "id": "66c123456789" }
 * @access  Authenticated (Requires 'news.unpublish' permission)
 */
newsRouter.post('/unpublish', authenticate, requirePermission('news.unpublish'), unpublishNews);

/**
 * @route   POST /api/v1/news/archive
 * @desc    Move article to ARCHIVED state.
 * @body    { "id": "66c123456789" }
 * @access  Authenticated (Requires 'news.archive' permission)
 */
newsRouter.post('/archive', authenticate, requirePermission('news.archive'), archiveNews);

/**
 * @route   POST /api/v1/news/delete
 * @desc    Delete news article record permanently from database.
 * @body    { "id": "66c123456789" }
 * @access  Authenticated
 */
newsRouter.post('/delete', authenticate, deleteNews);


// =============================================================================
// SECTION 5: METRICS & REVISIONS
// =============================================================================

/**
 * @route   POST /api/v1/news/views
 * @desc    Increment reader view counter for an article.
 * @body    { "id": "66c123456789" }
 * @access  Public
 */
newsRouter.post('/views', incrementViews);

/**
 * @route   POST /api/v1/news/revisions
 * @desc    Get historical revision log for an article.
 * @body    { "id": "66c123456789" }
 * @access  Authenticated
 */
newsRouter.post(
  '/revisions',
  authenticate,
  requirePermission('news.view'),
  getNewsRevisions,
);
