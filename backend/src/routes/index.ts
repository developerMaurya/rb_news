import { Router } from 'express';
import { healthRouter } from './health.route';

// Core Authentication & Profile Routers
import { authRouter } from '../modules/auth/auth.router';
import { profileRouter } from '../modules/user-features/profile.router';
import { bookmarkRouter } from '../modules/user-features/bookmark.router';
import { commentRouter } from '../modules/user-features/comment.router';

// Role-based Workflow Routers
import { mobileRouter } from '../modules/mobile/mobile.router';
import { reporterRouter } from '../modules/reporter/reporter.router';
import { subadminRouter } from '../modules/subadmin/subadmin.router';
import { adminRouter } from '../modules/admin/admin.router';

// General System & Administration Routers
import { userRouter } from '../modules/users/user.router';
import { roleRouter } from '../modules/roles/role.router';
import { permissionRouter } from '../modules/permissions/permission.router';
import { platformSettingsRouter } from '../modules/system/platformSettings.router';
import { getPublicConfig } from '../modules/system/publicConfig.controller';

// Content & Taxonomy Routers
import { newsRouter } from '../modules/news/news.router';
import { categoryRouter } from '../modules/categories/category.router';
import { tagRouter } from '../modules/tags/tag.router';
import { mediaRouter } from '../modules/media/media.router';
import { galleryRouter } from '../modules/media/gallery.router';
import { videoNewsRouter } from '../modules/media/videoNews.router';
import { webhookRouter } from './webhook.router';

// Location & Region Routers
import { stateRouter, districtRouter, tehsilRouter } from '../modules/locations/location.router';

// Special Content Routers
import { breakingNewsRouter } from '../modules/special-content/breakingNews.router';
import { liveBlogRouter } from '../modules/special-content/liveBlog.router';
import { epaperRouter } from '../modules/special-content/epaper.router';
import { jobRouter } from '../modules/other-content/job.router';
import { schemeRouter } from '../modules/other-content/scheme.router';
import { weatherRouter } from '../modules/other-content/weather.router';
import { horoscopeRouter } from '../modules/other-content/horoscope.router';

// Discovery, Search & Notification Routers
import { searchRouter } from '../modules/discovery/search.router';
import { trendingRouter } from '../modules/discovery/trending.router';
import { feedRouter } from '../modules/discovery/feed.router';
import { homeRouter } from '../modules/discovery/home.router';
import { dashboardRouter } from '../modules/dashboard/dashboard.router';
import { seoRouter } from '../modules/discovery/seo.router';
import { notificationRouter } from '../modules/notifications/notification.router';
import { adRouter } from '../modules/ads/ad.router';
import { adPlacementRouter } from '../modules/ads/adPlacement.router';
import { analyticsRouter } from '../modules/analytics/analytics.router';

import {
  getCategoryNews,
  getStateNews,
  getDistrictNews,
  getTehsilNews,
} from '../modules/discovery/feed.controller';
import { optionalAuthenticate } from '../middleware/auth.middleware';

const apiV1Router = Router();

/**
 * -----------------------------------------------------------------------------
 * JAN SANVAD / MCZEN NEWS PLATFORM - API V1 ROUTE REGISTRY
 * -----------------------------------------------------------------------------
 * Comprehensive API routing table with role-isolated endpoints for:
 * 1. Mobile Public Apps (/api/v1/mobile)
 * 2. User & Public Web (/api/v1/auth, /api/v1/profile, /api/v1/bookmarks, /api/v1/comments)
 * 3. Reporter News Dashboard & Testing (/api/v1/reporter)
 * 4. SubAdmin Review & Moderation (/api/v1/subadmin)
 * 5. Executive Admin Platform Control (/api/v1/admin)
 * -----------------------------------------------------------------------------
 */

// --- 1. System Health & Public Configuration ---
// GET /api/v1/ -> System Health Check (Database, Uptime, Environment)
apiV1Router.use('/', healthRouter);

// GET/POST /api/v1/config/public -> Safe Public Platform Configuration Variables
apiV1Router.get('/config/public', getPublicConfig);
apiV1Router.post('/config/public', getPublicConfig);


// --- 2. Unified Core Public APIs (/api/v1/public) ---
// 1. GET /public/categories (Categories + SubCategories)
// 2. GET /public/states (States + Districts)
// 3. POST /public/home (Unified Aggregator & Filter Engine)
import { publicRouter } from '../modules/discovery/public.router';
apiV1Router.use('/public', publicRouter);
apiV1Router.use('/mobile', mobileRouter);


// --- 3. User Authentication & Profile Management APIs ---
// POST /api/v1/auth/register, /login, /logout, /refresh-token, GET /me
apiV1Router.use('/auth', authRouter);

// GET/PUT /api/v1/profile & PUT /api/v1/profile/password
apiV1Router.use('/profile', profileRouter);

// Comprehensive User Portal API Suite (/api/v1/user/*)
import { userPortalRouter } from '../modules/user-features/userPortal.router';
apiV1Router.use('/user', userPortalRouter);

// POST/GET/DELETE /api/v1/bookmarks/:newsId
apiV1Router.use('/bookmarks', bookmarkRouter);

// POST/GET/PUT/DELETE /api/v1/comments & /api/v1/news/:newsId/comments
apiV1Router.use('/', commentRouter);


// --- 4. Reporter Editorial Workflow APIs (/api/v1/reporter) ---
// Draft creation -> Automated Testing -> Submit for SubAdmin review -> Cancel submission -> Review history
// Endpoints: /dashboard, /news, /news/:id, /news/:id/submit, /news/:id/test, /news/:id/media, /news/:id/reviews
apiV1Router.use('/reporter', reporterRouter);


// --- 5. SubAdmin Editorial Review & Testing APIs (/api/v1/subadmin) ---
// Article Review -> Edit -> Automated Testing -> Approve (Ready for Admin) -> Reject -> Request Changes -> Moderation
// Endpoints: /dashboard, /news, /news/:id/review, /news/:id/approve, /news/:id/reject, /news/:id/request-changes, /reviews, /comments
apiV1Router.use('/subadmin', subadminRouter);


// --- 6. Executive Admin Platform Control APIs (/api/v1/admin) ---
// Final Publishing Control -> Unpublish -> Feature/Breaking Toggles -> Full User/Reporter/SubAdmin CRUD -> Categories & Tags CRUD
// Endpoints: /dashboard, /news, /news/:id/publish, /users, /reporters, /subadmins, /categories, /tags
apiV1Router.use('/admin', adminRouter);


// --- 7. General Web & Content Modules ---
// Standard Web News Endpoint (/api/v1/news)
apiV1Router.use('/news', newsRouter);

// Taxonomy Endpoints
apiV1Router.use('/categories', categoryRouter);
apiV1Router.use('/tags', tagRouter);

// Media & Direct Cloudflare Upload Endpoints (/api/v1/media)
apiV1Router.use('/media', mediaRouter);
apiV1Router.use('/galleries', galleryRouter);
apiV1Router.use('/videos', videoNewsRouter);
apiV1Router.use('/webhooks', webhookRouter);

// Location Master Dataset Routes (/api/v1/states, /districts, /tehsils)
apiV1Router.use('/states', stateRouter);
apiV1Router.use('/districts', districtRouter);
apiV1Router.use('/tehsils', tehsilRouter);

// Platform System Administration Routes
import { newsletterRouter } from '../modules/system/newsletter.router';

import { supportTicketRouter } from '../modules/system/supportTicket.router';
import { sosAlertRouter } from '../modules/system/sosAlert.router';

apiV1Router.use('/users', userRouter);
apiV1Router.use('/roles', roleRouter);
apiV1Router.use('/permissions', permissionRouter);
apiV1Router.use('/platform-settings', platformSettingsRouter);
apiV1Router.use('/newsletter', newsletterRouter);
apiV1Router.use('/support', supportTicketRouter);
apiV1Router.use('/sos', sosAlertRouter);

// Special Content & Regional Feature Routes
apiV1Router.use('/breaking-news', breakingNewsRouter);
apiV1Router.use('/live-blogs', liveBlogRouter);
apiV1Router.use('/epaper', epaperRouter);
apiV1Router.use('/jobs', jobRouter);
apiV1Router.use('/schemes', schemeRouter);
apiV1Router.use('/weather', weatherRouter);
apiV1Router.use('/horoscope', horoscopeRouter);

import { paymentRouter } from '../modules/payments/payment.router';

// Discovery, Search, Feed, Home, Payments & Analytics Routes
apiV1Router.use('/search', searchRouter);
apiV1Router.use('/trending', trendingRouter);
apiV1Router.use('/feed', feedRouter);
apiV1Router.use('/home', homeRouter);
apiV1Router.use('/dashboard', dashboardRouter);
apiV1Router.use('/seo', seoRouter);
apiV1Router.use('/notifications', notificationRouter);
apiV1Router.use('/payments', paymentRouter);
apiV1Router.use('/ads', adRouter);
apiV1Router.use('/ad-placements', adPlacementRouter);
apiV1Router.use('/analytics', analyticsRouter);

// Category & Location Specific Feed Sub-Routes
apiV1Router.get('/categories/:slug/news', optionalAuthenticate, getCategoryNews);
apiV1Router.post('/categories/:slug/news', optionalAuthenticate, getCategoryNews);

apiV1Router.get('/states/:slug/news', optionalAuthenticate, getStateNews);
apiV1Router.post('/states/:slug/news', optionalAuthenticate, getStateNews);

apiV1Router.get('/districts/:slug/news', optionalAuthenticate, getDistrictNews);
apiV1Router.post('/districts/:slug/news', optionalAuthenticate, getDistrictNews);

apiV1Router.get('/tehsils/:slug/news', optionalAuthenticate, getTehsilNews);
apiV1Router.post('/tehsils/:slug/news', optionalAuthenticate, getTehsilNews);

export default apiV1Router;
