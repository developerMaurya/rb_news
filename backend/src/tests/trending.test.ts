import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('Trending Content Suite (/api/v1/trending)', () => {
  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();
  }, 30000);

  afterAll(async () => {
    await closeDatabase();
  });

  it('1. Fetch Trending Searches', async () => {
    const res = await request(app).get('/api/v1/trending/searches');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);

  it('2. Fetch Trending News', async () => {
    const res = await request(app).get('/api/v1/trending/news?window=24h');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);

  it('3. Fetch Trending Videos', async () => {
    const res = await request(app).get('/api/v1/trending/videos');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);
});
