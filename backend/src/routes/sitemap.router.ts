import { Router } from 'express';
import { getSitemapIndex, getSubSitemap, getRobotsTxt } from '../modules/discovery/sitemap.controller';

export const sitemapRouter = Router();

sitemapRouter.post('/sitemap.xml', getSitemapIndex);
sitemapRouter.post('/sitemap-news.xml', (_req, res, next) => { (_req as any).body = { type: 'news' }; getSubSitemap(_req, res, next); });
sitemapRouter.post('/sitemap-categories.xml', (_req, res, next) => { (_req as any).body = { type: 'categories' }; getSubSitemap(_req, res, next); });
sitemapRouter.post('/sitemap-videos.xml', (_req, res, next) => { (_req as any).body = { type: 'videos' }; getSubSitemap(_req, res, next); });
sitemapRouter.post('/sitemap-jobs.xml', (_req, res, next) => { (_req as any).body = { type: 'jobs' }; getSubSitemap(_req, res, next); });
sitemapRouter.post('/sitemap-locations.xml', (_req, res, next) => { (_req as any).body = { type: 'locations' }; getSubSitemap(_req, res, next); });
sitemapRouter.post('/robots.txt', getRobotsTxt);

// Standard GET handlers for search engine crawlers
sitemapRouter.get('/sitemap.xml', getSitemapIndex);
sitemapRouter.get('/sitemap-:type.xml', getSubSitemap);
sitemapRouter.get('/robots.txt', getRobotsTxt);
