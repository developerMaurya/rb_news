import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('Platform Settings Management Suite (/api/v1/platform-settings)', () => {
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

  it('1. Retrieve General Platform Settings', async () => {
    const res = await request(app)
      .get('/api/v1/platform-settings/general')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.platformName).toBeDefined();
  }, 30000);

  it('2. Update General Platform Settings', async () => {
    const res = await request(app)
      .put('/api/v1/platform-settings/general')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        platformName: 'Jan Samvad Hindi Portal',
        contactEmail: 'contact@jansamvad.com',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);

  it('3. Fetch Integration Status (Masks Secrets)', async () => {
    const res = await request(app)
      .get('/api/v1/platform-settings/integrations/status')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.cloudflareImages).toBeDefined();
    expect(res.body.data.firebase).toBeDefined();
  }, 30000);

  it('4. Public Platform Config (Unauthenticated Safe Endpoint)', async () => {
    const res = await request(app).get('/api/v1/config/public');

    expect(res.status).toBe(200);
    expect(res.body.data.platform.name).toBeDefined();
    expect(res.body.data.features).toBeDefined();
    expect(res.body.data.credentials).toBeUndefined(); // Secrets NEVER exposed!
  }, 30000);
});
