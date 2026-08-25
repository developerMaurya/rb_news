import { News, NewsStatus } from '../../modules/news/news.model';
import { Tag } from '../../modules/tags/tag.model';

export const publishScheduledArticles = async (): Promise<number> => {
  const now = new Date();

  const scheduledNews = await News.find({
    status: NewsStatus.APPROVED,
    scheduledAt: { $lte: now },
  });

  if (scheduledNews.length === 0) {
    return 0;
  }

  let count = 0;
  for (const news of scheduledNews) {
    news.status = NewsStatus.PUBLISHED;
    news.publishedAt = now;
    await news.save();

    if (news.tags && news.tags.length > 0) {
      await Tag.updateMany({ _id: { $in: news.tags } }, { $inc: { usageCount: 1 } });
    }
    count += 1;
  }

  console.log(`⏰ Scheduled Publishing Service: Automatically published ${count} scheduled articles`);
  return count;
};
