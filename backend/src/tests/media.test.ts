import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Media } from '../modules/media/media.model';

describe('Media API & Cloudflare Direct Upload Suite (/api/v1/media)', () => {
  let superAdminToken = '';

  const getSuperAdminToken = async () => {
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'superadmin@jansamvad.com',
      password: 'Admin@123456',
    });
    return loginRes.body.data.accessToken;
  };

  const ensureCloudflareConfigured = async () => {
    await request(app)
      .put('/api/v1/platform-settings/integrations')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        key: 'cloudflare',
        publicConfig: { imagesAccountHash: 'mock-hash' },
        credentials: {
          accountId: 'mock-account-id',
          imagesApiToken: 'mock-images-token',
          streamApiToken: 'mock-stream-token',
        },
      });
  };

  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();
    superAdminToken = await getSuperAdminToken();
    await ensureCloudflareConfigured();
  }, 30000);

  afterAll(async () => {
    await Media.deleteMany({ originalFileName: /test-media-/ });
    await closeDatabase();
  });

  let imageMediaId = '';
  let imageAssetId = '';
  let videoMediaId = '';

  it('1. Request Image Direct Upload URL', async () => {
    await ensureCloudflareConfigured();
    const res = await request(app)
      .post('/api/v1/media/images/upload-url')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        fileName: 'test-media-image.jpg',
        contentType: 'image/jpeg',
        altText: 'Sample Alt Text',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.mediaId).toBeDefined();
    expect(res.body.data.uploadUrl).toBeDefined();
    expect(res.body.data.assetId).toBeDefined();

    imageMediaId = res.body.data.mediaId;
    imageAssetId = res.body.data.assetId;
  }, 30000);

  it('2. Complete & Verify Image Upload', async () => {
    const res = await request(app)
      .post(`/api/v1/media/images/${imageMediaId}/complete`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('READY');
    expect(res.body.data.deliveryUrl).toBeDefined();
  }, 30000);

  it('3. Update Image Metadata', async () => {
    const res = await request(app)
      .put(`/api/v1/media/images/${imageMediaId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        altText: 'Updated Hindi Photo Alt Text',
        caption: 'Detailed Photo Caption',
        credit: 'Staff Reporter',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.altText).toBe('Updated Hindi Photo Alt Text');
    expect(res.body.data.credit).toBe('Staff Reporter');
  }, 30000);

  it('4. Request Video Direct Upload URL', async () => {
    await ensureCloudflareConfigured();
    const res = await request(app)
      .post('/api/v1/media/videos/upload-url')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        fileName: 'test-media-video.mp4',
        contentType: 'video/mp4',
        title: 'Video News Coverage',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.mediaId).toBeDefined();
    expect(res.body.data.uploadUrl).toBeDefined();

    videoMediaId = res.body.data.mediaId;
  }, 30000);

  it('5. Check Video Processing Status', async () => {
    const res = await request(app).get(`/api/v1/media/videos/${videoMediaId}/status`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('READY');
    expect(res.body.data.duration).toBeGreaterThan(0);
  }, 30000);

  it('6. Query Media List via Admin API', async () => {
    const res = await request(app)
      .get('/api/v1/media')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  }, 30000);

  it('7. Process Cloudflare Webhook Callback', async () => {
    const res = await request(app)
      .post('/api/v1/webhooks/cloudflare/images')
      .send({
        id: imageAssetId,
        event: 'ready',
        variants: ['https://imagedelivery.net/variant1'],
      });

    expect(res.status).toBe(200);
    expect(res.body.data.processed).toBe(true);
  }, 30000);

  it('8. Delete Media Asset', async () => {
    const res = await request(app)
      .delete(`/api/v1/media/images/${imageMediaId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const doc = await Media.findById(imageMediaId);
    expect(doc?.status).toBe('DELETED');
  }, 30000);
});
