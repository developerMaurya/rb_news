import { Router } from 'express';
import {
  getMobileHome,
  getMobileCategories,
  getMobileStates,
  getMobileStateDistricts,
  getMobileSubCategories,
  filterMobileNews,
  searchMobileNews,
  getMobileNewsDetail,
  getMobileRelatedNews,
} from './mobile.controller';

/**
 * Mobile Router
 * Dedicated public endpoints specifically designed for Mobile Developers.
 * All operations take dynamic payload filters in the request body for simplicity.
 */
export const mobileRouter = Router();

// 1. Mobile Home API (Public - Aggregated sections)
mobileRouter.post('/home', getMobileHome);

// 2. Mobile Category API (Public - Categories with nested SubCategories)
mobileRouter.get('/categories', getMobileCategories);

// 3. Mobile State API (Public - States list)
mobileRouter.get('/states', getMobileStates);

// 4. State -> District API (Public - Body: { state })
mobileRouter.post('/state/districts', getMobileStateDistricts);

// 5. Category -> SubCategory API (Public - Body: { category })
mobileRouter.post('/category/subcategories', getMobileSubCategories);

// 6. Main Filter API (Public - Body payload filters)
mobileRouter.post('/news/filter', filterMobileNews);

// 7. Search API (Public - Body search query)
mobileRouter.post('/search', searchMobileNews);

// 8. News Detail API (Public - Body: { newsId } or { slug })
mobileRouter.post('/news/detail', getMobileNewsDetail);

// 9. Related News API (Public - Body: { newsId, category, subCategory })
mobileRouter.post('/news/related', getMobileRelatedNews);
