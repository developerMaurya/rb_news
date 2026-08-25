import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('Feature Flags Suite (/api/v1/platform-settings/features)', () => {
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

  it('1. Retrieve System Feature Flags', async () => {
    const res = await request(app)
      .get('/api/v1/platform-settings/features')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.flags.breakingNews).toBe(true);
  }, 30000);

  it('2. Update Feature Flag Configuration', async () => {
    const res = await request(app)
      .put('/api/v1/platform-settings/features')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        breakingNews: true,
        ads: true,
        jobs: false,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
