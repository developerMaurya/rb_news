import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('Admin Notification Dispatch & Firebase Health Suite (/api/v1/notifications/send)', () => {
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

  it('1. Test Firebase Connection Status via Platform Settings API', async () => {
    const res = await request(app)
      .post('/api/v1/platform-settings/integrations/firebase/test')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.configured).toBeDefined();
    expect(res.body.data.privateKey).toBeUndefined(); // Private key NEVER exposed!
  }, 30000);

  it('2. Dispatch Manual Admin Push Notification (Mocked Provider Test)', async () => {
    const res = await request(app)
      .post('/api/v1/notifications/send')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'Platform Maintenance Notice',
        body: 'Jan Samvad will undergo scheduled maintenance tonight at midnight.',
        type: 'SYSTEM',
        audience: 'ALL_USERS',
        deepLink: {
          route: '/settings',
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tokensTargeted).toBeDefined();
  }, 30000);

  it('3. Prevent Unauthorized Non-Admin Notification Dispatch', async () => {
    const res = await request(app).post('/api/v1/notifications/send').send({
      title: 'Hacked Title',
      body: 'Spam body',
      type: 'CUSTOM',
      audience: 'ALL_USERS',
    });

    expect(res.status).toBe(401);
  }, 30000);
});
