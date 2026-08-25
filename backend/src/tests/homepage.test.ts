import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('Homepage Aggregation Suite (/api/v1/home)', () => {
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
    await closeDatabase();
  });

  it('1. Fetch Aggregated Homepage Data Publicly', async () => {
    const res = await request(app).get('/api/v1/home');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.latestNews).toBeDefined();
    expect(res.body.data.categorySections).toBeDefined();
  }, 30000);

  it('2. Fetch Homepage Layout Configuration via Super Admin Settings', async () => {
    const res = await request(app)
      .get('/api/v1/platform-settings/homepage')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.sections).toBeDefined();
    expect(Array.isArray(res.body.data.sections)).toBe(true);
  }, 30000);

  it('3. Update Homepage Layout Configuration via Super Admin', async () => {
    const res = await request(app)
      .put('/api/v1/platform-settings/homepage')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        category: 'homepage',
        key: 'homepage',
        publicConfig: {
          breakingLimit: 8,
          latestLimit: 12,
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
