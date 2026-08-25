import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('Device Token Management Suite (/api/v1/notifications/devices)', () => {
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

  it('1. Register Authenticated Device Token', async () => {
    const res = await request(app)
      .post('/api/v1/notifications/devices')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        token: 'fcm_token_test_authenticated_device_123',
        platform: 'ANDROID',
        deviceId: 'device_android_xyz',
        appVersion: '1.0.0',
        deviceModel: 'Pixel 8 Pro',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.deviceId).toBeDefined();
  }, 30000);

  it('2. Register Guest Device Token', async () => {
    const res = await request(app).post('/api/v1/notifications/devices/guest').send({
      token: 'fcm_token_test_guest_device_456',
      platform: 'IOS',
      deviceId: 'device_ios_abc',
      appVersion: '1.0.0',
      deviceModel: 'iPhone 15',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.deviceId).toBeDefined();
  }, 30000);

  it('3. List Registered Devices (Masked Tokens)', async () => {
    const res = await request(app)
      .get('/api/v1/notifications/devices')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0].token).toBeUndefined(); // Raw FCM token masked!
  }, 30000);
});
