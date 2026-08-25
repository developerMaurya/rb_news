import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { BreakingNews } from '../modules/special-content/breakingNews.model';

describe('Breaking News API Suite (/api/v1/breaking-news)', () => {
  let superAdminToken = '';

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
  }, 30000);

  afterAll(async () => {
    await BreakingNews.deleteMany({ headline: /Test Breaking/ });
    await closeDatabase();
  });

  let breakingId = '';

  it('1. Create Breaking News item as Admin', async () => {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app)
      .post('/api/v1/breaking-news')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        headline: 'Test Breaking: Major Political Event Unfolds',
        shortText: 'Urgent updates regarding the state election',
        priority: 10,
        displayOrder: 1,
        expiresAt,
        status: 'ACTIVE',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBeDefined();
    breakingId = res.body.data._id;
  }, 30000);

  it('2. Fetch Active Breaking News Publicly', async () => {
    const res = await request(app).get('/api/v1/breaking-news');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0].headline).toContain('Test Breaking');
  }, 30000);

  it('3. Update Breaking News Details', async () => {
    const res = await request(app)
      .put(`/api/v1/breaking-news/${breakingId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        headline: 'Test Breaking: Major Political Event Updated',
        priority: 15,
      });

    expect(res.status).toBe(200);
    expect(res.body.data.priority).toBe(15);
  }, 30000);

  it('4. Toggle Breaking News Status to INACTIVE', async () => {
    const res = await request(app)
      .patch(`/api/v1/breaking-news/${breakingId}/status`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        status: 'INACTIVE',
        isActive: false,
      });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('INACTIVE');
  }, 30000);

  it('5. Delete Breaking News Item', async () => {
    const res = await request(app)
      .delete(`/api/v1/breaking-news/${breakingId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
