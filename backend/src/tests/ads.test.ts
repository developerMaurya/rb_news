import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { AdPlacement } from '../modules/ads/adPlacement.model';
import { Ad } from '../modules/ads/ad.model';

describe('Ads Management & Public Serving Suite (/api/v1/ads)', () => {
  let superAdminToken = '';
  let placementId = '';
  let adId = '';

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
    await AdPlacement.deleteMany({});
    await Ad.deleteMany({});
    superAdminToken = await getSuperAdminToken();
  }, 30000);

  afterAll(async () => {
    await closeDatabase();
  });

  it('1. Create Ad Placement Zone', async () => {
    const res = await request(app)
      .post('/api/v1/ad-placements')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        key: 'TEST_ARTICLE_TOP',
        name: 'Article Header Banner Zone',
        allowedTypes: ['BANNER'],
        maxAds: 3,
      });

    expect(res.status).toBe(201);
    expect(res.body.data._id).toBeDefined();
    placementId = res.body.data._id;
  }, 30000);

  it('2. Create Active Ad Campaign', async () => {
    const now = new Date();
    const future = new Date(Date.now() + 864000000); // +10 days

    const res = await request(app)
      .post('/api/v1/ads')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Festive Season Promo Banner',
        type: 'BANNER',
        placement: placementId,
        targetUrl: 'https://jansamvad.com/promo',
        status: 'ACTIVE',
        startAt: now.toISOString(),
        endAt: future.toISOString(),
        priority: 10,
        targeting: { platform: 'ALL' },
      });

    expect(res.status).toBe(201);
    expect(res.body.data._id).toBeDefined();
    adId = res.body.data._id;
  }, 30000);

  it('3. Serve Public Eligible Ads for Placement Zone', async () => {
    const res = await request(app).get(`/api/v1/ads/serve?placement=TEST_ARTICLE_TOP&platform=WEB`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0]._id).toBe(adId);
  }, 30000);

  it('4. Track Public Ad Impression Event', async () => {
    const res = await request(app).post(`/api/v1/ads/${adId}/impression`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);

  it('5. Track Public Ad Click Event', async () => {
    const res = await request(app).post(`/api/v1/ads/${adId}/click`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
