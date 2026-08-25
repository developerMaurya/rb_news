import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Gallery } from '../modules/media/gallery.model';
import { GalleryItem } from '../modules/media/galleryItem.model';
import { Media, MediaType, MediaStatus } from '../modules/media/media.model';

describe('Photo Galleries API Suite (/api/v1/galleries)', () => {
  let superAdminToken = '';
  let sampleMediaId1 = '';
  let sampleMediaId2 = '';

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

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${superAdminToken}`);
    const authorId = meRes.body.data.user.id;

    const m1 = await Media.create({
      type: MediaType.IMAGE,
      provider: 'CLOUDFLARE',
      providerAssetId: 'asset-gallery-1',
      originalFileName: 'gallery-photo-1.jpg',
      contentType: 'image/jpeg',
      status: MediaStatus.READY,
      uploadedBy: authorId,
    });
    sampleMediaId1 = m1._id.toString();

    const m2 = await Media.create({
      type: MediaType.IMAGE,
      provider: 'CLOUDFLARE',
      providerAssetId: 'asset-gallery-2',
      originalFileName: 'gallery-photo-2.jpg',
      contentType: 'image/jpeg',
      status: MediaStatus.READY,
      uploadedBy: authorId,
    });
    sampleMediaId2 = m2._id.toString();
  }, 30000);

  afterAll(async () => {
    await GalleryItem.deleteMany({});
    await Gallery.deleteMany({ title: /Test Gallery/ });
    await Media.deleteMany({ providerAssetId: /asset-gallery-/ });
    await closeDatabase();
  });

  let galleryId = '';
  let gallerySlug = '';
  let firstItemId = '';

  it('1. Create Photo Gallery Draft', async () => {
    const res = await request(app)
      .post('/api/v1/galleries')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'Test Gallery Event Photo Coverage',
        description: 'Exclusive photos from recent press event',
        coverMedia: sampleMediaId1,
        items: [
          { media: sampleMediaId1, caption: 'First photo caption' },
          { media: sampleMediaId2, caption: 'Second photo caption' },
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('DRAFT');

    galleryId = res.body.data._id;
    gallerySlug = res.body.data.slug;
  }, 30000);

  it('2. Verify Public GET Hides Draft Gallery', async () => {
    const res = await request(app).get(`/api/v1/galleries/slug/${gallerySlug}`);
    expect(res.status).toBe(404);
  }, 30000);

  it('3. Publish Photo Gallery', async () => {
    const res = await request(app)
      .put(`/api/v1/galleries/${galleryId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ status: 'PUBLISHED' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('PUBLISHED');
  }, 30000);

  it('4. Retrieve Published Gallery Details with Items', async () => {
    const res = await request(app).get(`/api/v1/galleries/${galleryId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.gallery.title).toBe('Test Gallery Event Photo Coverage');
    expect(Array.isArray(res.body.data.items)).toBe(true);
    expect(res.body.data.items.length).toBe(2);

    firstItemId = res.body.data.items[0]._id;
  }, 30000);

  it('5. Reorder Gallery Items', async () => {
    const res = await request(app)
      .put(`/api/v1/galleries/${galleryId}/items/reorder`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        items: [
          { itemId: firstItemId, order: 10 },
        ],
      });

    expect(res.status).toBe(200);
  }, 30000);

  it('6. Delete Gallery', async () => {
    const res = await request(app)
      .delete(`/api/v1/galleries/${galleryId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
  }, 30000);
});
