import { News, INews } from './news.model';
import { Category } from '../categories/category.model';

export interface TestResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
  testedAt: Date;
}

export class NewsTesterService {
  public static async runAutomatedTest(newsId: string): Promise<TestResult> {
    const news = await News.findById(newsId);
    if (!news) {
      return {
        passed: false,
        errors: ['News article not found'],
        warnings: [],
        testedAt: new Date(),
      };
    }
    return this.validateNews(news);
  }

  public static async validateNews(news: INews): Promise<TestResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // 1. Title Check
    if (!news.title || news.title.trim().length === 0) {
      errors.push('Title is required');
    } else if (news.title.trim().length < 10) {
      warnings.push('Title is very short (less than 10 characters)');
    }

    // 2. Description / Excerpt Check
    const desc = news.shortDescription || news.excerpt;
    if (!desc || desc.trim().length === 0) {
      errors.push('Short description / Excerpt is required');
    } else if (desc.trim().length < 30) {
      warnings.push('Description is short (less than 30 characters)');
    }

    // 3. Content Check
    if (!news.content || news.content.trim().length === 0) {
      errors.push('Article content is required');
    } else if (news.content.trim().length < 100) {
      warnings.push('Article content length is short (less than 100 characters)');
    }

    // 4. Category Check
    if (!news.category) {
      errors.push('Category is required');
    } else {
      const categoryExists = await Category.findById(news.category);
      if (!categoryExists) {
        errors.push('Specified Category does not exist in the database');
      }
    }

    // 5. Featured Image Check
    const imgUrl = news.featuredImage || news.image || news.imageUrl;
    if (!imgUrl || imgUrl.trim().length === 0) {
      errors.push('Featured image is required');
    } else if (!imgUrl.startsWith('http://') && !imgUrl.startsWith('https://') && !imgUrl.startsWith('/')) {
      warnings.push('Featured image URL format may be invalid');
    }

    // 6. Slug Validity & Uniqueness Check
    if (!news.slug || news.slug.trim().length === 0) {
      errors.push('Slug is required');
    } else {
      const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
      if (!slugRegex.test(news.slug)) {
        warnings.push('Slug contains special characters or uppercase letters');
      }

      // Check duplicate slug excluding current news
      const duplicateCount = await News.countDocuments({
        slug: news.slug.toLowerCase().trim(),
        _id: { $ne: news._id },
      });
      if (duplicateCount > 0) {
        errors.push(`Duplicate slug '${news.slug}' already exists in another article`);
      }
    }

    // 7. SEO Title & Description Check
    if (!news.seoTitle) {
      warnings.push('SEO title is missing');
    } else if (news.seoTitle.length < 15) {
      warnings.push('SEO title is short');
    }

    if (!news.seoDescription) {
      warnings.push('SEO description is missing');
    } else if (news.seoDescription.length < 50) {
      warnings.push('SEO description is short');
    }

    // 8. Tags Check
    if (!news.tags || news.tags.length === 0) {
      warnings.push('No tags attached to this article');
    }

    const passed = errors.length === 0;

    return {
      passed,
      errors,
      warnings,
      testedAt: new Date(),
    };
  }
}
