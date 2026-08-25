import { News, NewsStatus } from '../../modules/news/news.model';
import { Category } from '../../modules/categories/category.model';
import { Job } from '../../modules/other-content/job.model';
import { PlatformSettings } from '../../modules/system/platformSettings.model';
import { ApiError } from '../errors/apiError';
import { isValidObjectId } from '../utils/sanitize';

export class SeoService {
  /**
   * Helper to retrieve base public website domain from PlatformSettings or env fallback.
   */
  public static async getBaseWebsiteUrl(): Promise<string> {
    const setting = await PlatformSettings.findOne({ key: 'site' });
    const domain = setting?.publicConfig?.websiteUrl
      ? String(setting.publicConfig.websiteUrl)
      : process.env.PUBLIC_WEBSITE_URL || 'https://jansamvad.com';
    return domain.replace(/\/$/, '');
  }

  /**
   * Generates complete SEO metadata & JSON-LD structured data for any platform entity type.
   */
  public static async getSeoData(type: string, identifier: string) {
    const baseUrl = await this.getBaseWebsiteUrl();
    const cleanType = type.toLowerCase().trim();

    // 1. News Article SEO
    if (cleanType === 'news') {
      const news = isValidObjectId(identifier)
        ? await News.findById(identifier).populate('category author')
        : await News.findOne({ slug: identifier, status: NewsStatus.PUBLISHED }).populate('category author');

      if (!news || news.status !== NewsStatus.PUBLISHED) {
        throw ApiError.notFound('News article not found for SEO');
      }

      const canonicalUrl = news.canonicalUrl || `${baseUrl}/news/${news.slug}`;
      const title = news.seoTitle || news.title;
      const description = news.seoDescription || news.shortDescription || news.title;
      const ogImage = news.ogImage || (news.featuredImage ? `${baseUrl}/media/${news.featuredImage}` : `${baseUrl}/default-og.jpg`);

      return {
        title,
        description,
        keywords: news.seoKeywords && news.seoKeywords.length > 0 ? news.seoKeywords : ['news', 'hindi news'],
        canonicalUrl,
        ogTitle: news.ogTitle || title,
        ogDescription: news.ogDescription || description,
        ogImage,
        twitterCard: 'summary_large_image',
        twitterTitle: news.ogTitle || title,
        twitterDescription: news.ogDescription || description,
        twitterImage: ogImage,
        robots: 'index, follow',
        schema: {
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: news.title,
          description,
          image: [ogImage],
          datePublished: news.publishedAt ? news.publishedAt.toISOString() : news.createdAt.toISOString(),
          dateModified: news.updatedAt.toISOString(),
          mainEntityOfPage: canonicalUrl,
          author: {
            '@type': 'Person',
            name: (news.author as any)?.displayName || (news.author as any)?.firstName || 'Staff Reporter',
          },
          publisher: {
            '@type': 'Organization',
            name: 'Jan Samvad',
            logo: {
              '@type': 'ImageObject',
              url: `${baseUrl}/logo.png`,
            },
          },
        },
      };
    }

    // 2. Category SEO
    if (cleanType === 'category') {
      const cat = isValidObjectId(identifier)
        ? await Category.findById(identifier)
        : await Category.findOne({ slug: identifier });

      if (!cat) throw ApiError.notFound('Category not found for SEO');

      const canonicalUrl = `${baseUrl}/category/${cat.slug}`;
      const title = cat.seoTitle || `${cat.name} ${cat.nameHindi ? `(${cat.nameHindi})` : ''} - Jan Samvad`;
      const description = cat.seoDescription || cat.description || `${cat.name} news coverage on Jan Samvad Hindi News.`;

      return {
        title,
        description,
        canonicalUrl,
        ogTitle: title,
        ogDescription: description,
        robots: 'index, follow',
        schema: {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
            { '@type': 'ListItem', position: 2, name: cat.name, item: canonicalUrl },
          ],
        },
      };
    }

    // 3. Government Jobs SEO
    if (cleanType === 'job' || cleanType === 'jobs') {
      const job = isValidObjectId(identifier)
        ? await Job.findById(identifier)
        : await Job.findOne({ slug: identifier });

      if (!job) throw ApiError.notFound('Job posting not found for SEO');

      const canonicalUrl = `${baseUrl}/jobs/${job.slug}`;
      const title = job.seoTitle || `${job.title} - ${job.organization}`;
      const description = job.seoDescription || job.shortDescription || job.description;

      return {
        title,
        description,
        canonicalUrl,
        ogTitle: title,
        ogDescription: description,
        robots: 'index, follow',
        schema: {
          '@context': 'https://schema.org',
          '@type': 'JobPosting',
          title: job.title,
          hiringOrganization: {
            '@type': 'Organization',
            name: job.organization,
          },
          description: job.description,
          datePosted: job.createdAt.toISOString(),
          validThrough: job.expiresAt ? job.expiresAt.toISOString() : undefined,
          employmentType: job.applicationMode === 'ONLINE' ? 'FULL_TIME' : 'OTHER',
        },
      };
    }

    // 4. Default generic SEO fallback
    const canonicalUrl = `${baseUrl}/${cleanType}/${identifier}`;
    return {
      title: `${identifier.replace(/-/g, ' ')} - Jan Samvad`,
      description: `Latest updates and information on Jan Samvad.`,
      canonicalUrl,
      robots: 'index, follow',
      schema: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: identifier,
        url: canonicalUrl,
      },
    };
  }
}
