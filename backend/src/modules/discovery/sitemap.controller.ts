import { Request, Response, NextFunction } from 'express';
import { News, NewsStatus } from '../news/news.model';
import { Category } from '../categories/category.model';
import { Video } from '../media/video.model';
import { Job, JobStatus } from '../other-content/job.model';
import { State } from '../locations/state.model';
import { SeoService } from '../../common/services/seo.service';
import { getRequestParams } from '../../common/utils/request';

export const getSitemapIndex = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const baseUrl = await SeoService.getBaseWebsiteUrl();
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${baseUrl}/sitemap-news.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/sitemap-categories.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/sitemap-videos.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/sitemap-jobs.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/sitemap-locations.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
</sitemapindex>`;

    res.header('Content-Type', 'application/xml');
    return res.status(200).send(xml);
  } catch (error) {
    next(error);
  }
};

export const getSubSitemap = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type } = getRequestParams(req);
    const baseUrl = await SeoService.getBaseWebsiteUrl();

    let urls: Array<{ loc: string; lastmod: string; changefreq?: string; priority?: string }> = [];

    if (type === 'news') {
      const docs = await News.find({ status: NewsStatus.PUBLISHED, publishedAt: { $lte: new Date() } })
        .select('slug updatedAt publishedAt')
        .sort({ publishedAt: -1 })
        .limit(1000);

      urls = docs.map((d) => ({
        loc: `${baseUrl}/news/${d.slug}`,
        lastmod: (d.updatedAt || d.publishedAt || new Date()).toISOString(),
        changefreq: 'daily',
        priority: '0.9',
      }));
    } else if (type === 'categories') {
      const docs = await Category.find({ isActive: true }).select('slug updatedAt');
      urls = docs.map((d) => ({
        loc: `${baseUrl}/category/${d.slug}`,
        lastmod: d.updatedAt.toISOString(),
        changefreq: 'weekly',
        priority: '0.8',
      }));
    } else if (type === 'videos') {
      const docs = await Video.find({ status: 'PUBLISHED' }).select('slug updatedAt');
      urls = docs.map((d) => ({
        loc: `${baseUrl}/videos/${d.slug || d._id}`,
        lastmod: d.updatedAt.toISOString(),
        changefreq: 'weekly',
        priority: '0.7',
      }));
    } else if (type === 'jobs') {
      const docs = await Job.find({ status: JobStatus.PUBLISHED }).select('slug updatedAt');
      urls = docs.map((d) => ({
        loc: `${baseUrl}/jobs/${d.slug}`,
        lastmod: d.updatedAt.toISOString(),
        changefreq: 'daily',
        priority: '0.8',
      }));
    } else if (type === 'locations') {
      const docs = await State.find({ isActive: true }).select('slug updatedAt');
      urls = docs.map((d) => ({
        loc: `${baseUrl}/state/${d.slug}`,
        lastmod: d.updatedAt.toISOString(),
        changefreq: 'weekly',
        priority: '0.6',
      }));
    }

    const xmlEntries = urls
      .map(
        (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq || 'daily'}</changefreq>
    <priority>${u.priority || '0.5'}</priority>
  </url>`,
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlEntries}
</urlset>`;

    res.header('Content-Type', 'application/xml');
    return res.status(200).send(xml);
  } catch (error) {
    next(error);
  }
};

export const getRobotsTxt = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const baseUrl = await SeoService.getBaseWebsiteUrl();
    const content = `User-agent: *
Disallow: /api/v1/admin/
Disallow: /api/v1/auth/
Disallow: /api/v1/platform-settings/
Disallow: /api/v1/users/
Disallow: /api/v1/roles/
Disallow: /api/v1/permissions/

Sitemap: ${baseUrl}/sitemap.xml`;

    res.header('Content-Type', 'text/plain');
    return res.status(200).send(content);
  } catch (error) {
    next(error);
  }
};
