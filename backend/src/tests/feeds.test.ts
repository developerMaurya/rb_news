import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('Discovery Content Feeds Suite (/api/v1/feed, /api/v1/news)', () => {
  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();
  }, 30000);

  afterAll(async () => {
    await closeDatabase();
  });

  it('1. Fetch Latest News Feed', async () => {
    const res = await request(app).get('/api/v1/feed/latest');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);

  it('2. Fetch Featured News Feed', async () => {
    const res = await request(app).get('/api/v1/feed/featured');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);

  it('3. Fetch Active Breaking News Feed', async () => {
    const res = await request(app).get('/api/v1/feed/breaking');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);

  it('4. Fetch Category Feed by Slug', async () => {
    const res = await request(app).get('/api/v1/categories/national/news');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);

  it('5. Fetch State Feed by Slug', async () => {
    const res = await request(app).get('/api/v1/states/uttar-pradesh/news');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);
});
