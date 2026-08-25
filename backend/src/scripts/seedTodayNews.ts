import { connectDatabase, closeDatabase } from '../config/database';
import { News } from '../modules/news/news.model';

export const seedTodayNews = async () => {
  console.log('🌱 Connecting to database to seed Today\'s News (2026-08-25)...');
  await connectDatabase();

  const now = new Date();
  console.log(`📅 Current Server Date: ${now.toISOString()}`);

  // 1. Update existing published news articles to today's timestamp
  const updateResult = await News.updateMany(
    { status: 'PUBLISHED' },
    {
      $set: {
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    }
  );

  console.log(`✅ Updated ${updateResult.modifiedCount} existing news articles to Today's Date (${now.toISOString().split('T')[0]}).`);

  await closeDatabase();
  console.log('🎉 Today\'s News Seeding Completed Successfully!');
};

if (require.main === module) {
  seedTodayNews().catch((err) => {
    console.error('❌ Today News Seeding Error:', err);
    process.exit(1);
  });
}
