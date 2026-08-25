import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { News } from '../modules/news/news.model';

describe('Analytics & Content Performance Suite (/api/v1/analytics)', () => {
  let superAdminToken = '';
  let sampleNewsId = '';

  const getSuperAdminToken = async () => {
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'superadmin@jansamvad.com',
      password: 'Admin@123456',
    });
    return loginRes.body.data.accessToken;
  };

  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();
    superAdminToken = await getSuperAdminToken();

    const newsDoc = await News.findOne();
    if (newsDoc) sampleNewsId = newsDoc._id.toString();
  }, 60000);

  afterAll(async () => {
    await closeDatabase();
  });

  it('1. Record Public Engagement View Event', async () => {
    const res = await request(app).post('/api/v1/analytics/events').send({
      eventType: 'VIEW',
      resourceType: 'News',
      resourceId: sampleNewsId,
      deviceType: 'WEB',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);

  it('2. Fetch Protected News Content Performance Metrics (Admin)', async () => {
    const res = await request(app)
      .get('/api/v1/analytics/news')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.resourceType).toBe('News');
    expect(res.body.data.metrics.totalViews).toBeDefined();
  }, 30000);

  it('3. Fetch Author & Reporter Performance Analytics (Admin)', async () => {
    const res = await request(app)
      .get('/api/v1/analytics/authors')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);
});
