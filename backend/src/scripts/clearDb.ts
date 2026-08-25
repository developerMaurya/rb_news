import { connectDatabase, closeDatabase } from '../config/database';
import mongoose from 'mongoose';

export const clearAllData = async () => {
  console.log('🧹 Purging ALL collections from MongoDB database...');
  await connectDatabase();

  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
    console.log(`  └─ Cleared collection: ${key}`);
  }

  console.log('✅ ALL MongoDB database collections cleared completely!');
  await closeDatabase();
  process.exit(0);
};

clearAllData().catch((err) => {
  console.error('❌ Clear DB Error:', err);
  process.exit(1);
});
