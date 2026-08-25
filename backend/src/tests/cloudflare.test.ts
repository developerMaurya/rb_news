import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { PlatformSettings } from '../modules/system/platformSettings.model';

describe('Cloudflare Integration & Security Suite', () => {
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

  it('should return error when attempting upload URL generation while Cloudflare is unconfigured', async () => {
    // Temporarily delete cloudflare setting for unconfigured test
    await PlatformSettings.deleteOne({ key: 'cloudflare' });

    const res = await request(app)
      .post('/api/v1/media/images/upload-url')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ fileName: 'test-unconfigured.jpg' });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('CLOUDFLARE_IMAGES_NOT_CONFIGURED');
  }, 30000);

  it('should configure encrypted Cloudflare credentials via Super Admin PlatformSettings', async () => {
    const updateRes = await request(app)
      .put('/api/v1/platform-settings/integrations')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        key: 'cloudflare',
        publicConfig: {
          imagesAccountHash: 'mock-account-hash-12345',
        },
        credentials: {
          accountId: 'mock-cf-account-id',
          imagesApiToken: 'mock-cf-images-token',
          streamApiToken: 'mock-cf-stream-token',
        },
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.key).toBe('cloudflare');
    // Secret tokens must be masked in response!
    expect(updateRes.body.data.credentials.imagesApiToken).toContain('****');
  }, 30000);

  it('should run Super Admin Cloudflare connection test successfully', async () => {
    const testRes = await request(app)
      .post('/api/v1/platform-settings/integrations/cloudflare/test')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(testRes.status).toBe(200);
    expect(testRes.body.success).toBe(true);
    expect(testRes.body.data.images.configured).toBe(true);
    expect(testRes.body.data.images.connected).toBe(true);
    expect(testRes.body.data.stream.configured).toBe(true);
    expect(testRes.body.data.stream.connected).toBe(true);
  }, 30000);
});
