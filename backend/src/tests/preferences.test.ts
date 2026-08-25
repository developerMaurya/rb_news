import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('Notification Preferences Suite (/api/v1/notifications/preferences)', () => {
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

  it('1. Retrieve User Notification Preferences', async () => {
    const res = await request(app)
      .get('/api/v1/notifications/preferences')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.breakingNews).toBe(true);
  }, 30000);

  it('2. Update User Notification Preferences', async () => {
    const res = await request(app)
      .put('/api/v1/notifications/preferences')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        breakingNews: true,
        jobs: false,
        quietHours: {
          enabled: true,
          start: '23:00',
          end: '07:00',
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.jobs).toBe(false);
    expect(res.body.data.quietHours.enabled).toBe(true);
  }, 30000);

  it('3. Update Topic Subscriptions', async () => {
    const res = await request(app)
      .put('/api/v1/notifications/subscriptions')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        categories: [],
        states: [],
        districts: [],
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
