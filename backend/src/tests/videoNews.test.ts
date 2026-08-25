import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Video } from '../modules/media/video.model';
import { Media, MediaType, MediaStatus } from '../modules/media/media.model';
import { Category } from '../modules/categories/category.model';

describe('Video News API Suite (/api/v1/videos)', () => {
  let superAdminToken = '';
  let videoMediaId = '';
  let categoryId = '';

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

    const cat = await Category.findOne({ slug: 'national' });
    if (cat) categoryId = cat._id.toString();

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${superAdminToken}`);
    const authorId = meRes.body.data.user.id;

    const m = await Media.create({
      type: MediaType.VIDEO,
      provider: 'CLOUDFLARE',
      providerAssetId: 'asset-video-stream-1',
      originalFileName: 'test-video-coverage.mp4',
      contentType: 'video/mp4',
      status: MediaStatus.READY,
      uploadedBy: authorId,
    });
    videoMediaId = m._id.toString();
  }, 30000);

  afterAll(async () => {
    await Video.deleteMany({ title: /Test Video News/ });
    await Media.deleteMany({ providerAssetId: 'asset-video-stream-1' });
    await closeDatabase();
  });

  let videoNewsId = '';
  let videoNewsSlug = '';

  it('1. Fail creating Video News with non-VIDEO media type', async () => {
    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${superAdminToken}`);
    const imageMedia = await Media.create({
      type: MediaType.IMAGE,
      provider: 'CLOUDFLARE',
      providerAssetId: 'asset-invalid-type',
      originalFileName: 'not-a-video.jpg',
      contentType: 'image/jpeg',
      status: MediaStatus.READY,
      uploadedBy: meRes.body.data.user.id,
    });

    const res = await request(app)
      .post('/api/v1/videos')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'Test Video News Fail',
        media: imageMedia._id.toString(),
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('must be of type VIDEO');
    await Media.findByIdAndDelete(imageMedia._id);
  }, 30000);

  it('2. Create Video News Item', async () => {
    const res = await request(app)
      .post('/api/v1/videos')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'Test Video News Exclusive Coverage',
        description: 'Detailed description of the exclusive video news story',
        media: videoMediaId,
        category: categoryId,
        isFeatured: true,
        status: 'PUBLISHED',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('PUBLISHED');

    videoNewsId = res.body.data._id;
    videoNewsSlug = res.body.data.slug;
  }, 30000);

  it('3. Query Published Video News via Public API', async () => {
    const res = await request(app).get(`/api/v1/videos/slug/${videoNewsSlug}`);
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Test Video News Exclusive Coverage');
    expect(res.body.data.media._id).toBe(videoMediaId);
  }, 30000);

  it('4. Update Video News Details', async () => {
    const res = await request(app)
      .put(`/api/v1/videos/${videoNewsId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        description: 'Updated video news description text',
        isBreaking: true,
      });

    expect(res.status).toBe(200);
    expect(res.body.data.isBreaking).toBe(true);
  }, 30000);

  it('5. Delete Video News', async () => {
    const res = await request(app)
      .delete(`/api/v1/videos/${videoNewsId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
  }, 30000);
});
