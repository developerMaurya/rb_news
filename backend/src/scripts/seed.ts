import { connectDatabase, closeDatabase } from '../config/database';
import mongoose from 'mongoose';

import { seedRolesPermissionsAndUsers } from './seeders/seedRolesPermissions';
import { seedCategoriesAndTags } from './seeders/seedCategories';
import { seedLocations } from './seeders/seedLocations';
import { seedBreakingNewsAlerts } from './seeders/seedBreakingNews';
import { seedNewsArticles } from './seeders/seedNewsArticles';
import { seedOtherContent } from './seeders/seedOtherContent';

import { SystemRoles } from '../common/constants/roles';

export const seedDatabase = async (options: { reset?: boolean } = {}) => {
  console.log('🌱 Starting Clean Modular Seeding Orchestration Process...');

  await connectDatabase();

  if (options.reset || process.argv.includes('--reset')) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('❌ SAFETY ERROR: Cannot execute seed reset in PRODUCTION environment!');
    }
    console.log('🧹 Purging all existing database collections...');
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
    console.log('✅ Development Database Purged Safely.');
  }

  // 1. Roles & Permissions & Users Seeder
  const { userDocs } = await seedRolesPermissionsAndUsers();

  // 2. Categories & Tags Seeder
  const { categoryDocsMap } = await seedCategoriesAndTags();

  // 3. States & Locations Seeder
  const { stateUP, distVNS } = await seedLocations();

  const defaultAuthor = userDocs[SystemRoles.REPORTER]?._id || userDocs[SystemRoles.SUPER_ADMIN]?._id;

  // 4. Breaking News Ticker Seeder
  await seedBreakingNewsAlerts(defaultAuthor);

  // 5. Category-wise News Articles Seeder (6 Articles Per Category)
  await seedNewsArticles(categoryDocsMap, defaultAuthor, stateUP?._id, distVNS?._id);

  // 6. Other Content (Jobs & Schemes) Seeder
  await seedOtherContent();

  console.log('🎉 Clean Modular Seeding Completed Successfully!');

  if (require.main === module) {
    await closeDatabase();
    process.exit(0);
  }
};

if (require.main === module) {
  seedDatabase({ reset: true }).catch((err) => {
    console.error('❌ Seeding Error:', err);
    process.exit(1);
  });
}
