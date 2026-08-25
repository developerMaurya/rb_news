import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { PlatformSettings } from '../modules/system/platformSettings.model';

describe('Maintenance Mode Enforcement Suite (/api/v1/platform-settings/maintenance)', () => {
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
    await PlatformSettings.findOneAndUpdate(
      { key: 'maintenance' },
      { publicConfig: { enabled: false, maintenanceMode: false } },
      { upsert: true },
    );
    superAdminToken = await getSuperAdminToken();
  }, 30000);

  afterAll(async () => {
    // Restore maintenance mode to disabled directly in database
    await PlatformSettings.findOneAndUpdate(
      { key: 'maintenance' },
      { publicConfig: { enabled: false, maintenanceMode: false } },
      { upsert: true },
    );
    await closeDatabase();
  });

  it('1. Enable Maintenance Mode via Super Admin', async () => {
    const res = await request(app)
      .put('/api/v1/platform-settings/maintenance')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        enabled: true,
        message: 'System upgrade in progress',
        allowAdminAccess: true,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);

  it('2. Block Public API Requests with 503 During Maintenance', async () => {
    const res = await request(app).get('/api/v1/news');

    expect(res.status).toBe(503);
    expect(res.body.errorCode).toBe('MAINTENANCE_MODE');
  }, 30000);

  it('3. Allow Health Endpoint During Maintenance', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
  }, 30000);
});
