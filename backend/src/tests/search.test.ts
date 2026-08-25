import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('Global Search & Autocomplete Suite (/api/v1/search)', () => {
  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();
  }, 30000);

  afterAll(async () => {
    await closeDatabase();
  });

  it('1. Execute Global Search with Grouped type=all', async () => {
    const res = await request(app).get('/api/v1/search?q=State&type=all');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.results).toBeDefined();
    expect(res.body.data.results.news).toBeDefined();
  }, 30000);

  it('2. Search Specific Content Type (type=news)', async () => {
    const res = await request(app).get('/api/v1/search?q=Breaking&type=news');
    expect(res.status).toBe(200);
    expect(res.body.data.items).toBeDefined();
    expect(Array.isArray(res.body.data.items)).toBe(true);
  }, 30000);

  it('3. Fetch Search Suggestions', async () => {
    const res = await request(app).get('/api/v1/search/suggestions?q=Stat');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);

  it('4. Return Error on Empty Search Query', async () => {
    const res = await request(app).get('/api/v1/search?q=');
    expect(res.status).toBe(400);
    expect(res.body.message).toContain('required');
  }, 30000);
});
