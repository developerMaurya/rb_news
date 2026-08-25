import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Category } from '../modules/categories/category.model';
import { News, NewsStatus } from '../modules/news/news.model';

describe('Categories API Suite (/api/v1/categories)', () => {
  let superAdminToken = '';

  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'superadmin@jansamvad.com',
      password: 'Admin@123456',
    });
    superAdminToken = loginRes.body.data.accessToken;
  }, 30000);

  afterAll(async () => {
    await closeDatabase();
  });

  let createdCatId = '';

  it('should list public active categories', async () => {
    const res = await request(app).get('/api/v1/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);

  it('should create a new category as Super Admin', async () => {
    const res = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'State Breaking',
        nameHindi: 'राज्य ब्रेकिंग',
        description: 'Important state news',
        icon: '🗺️',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.slug).toBe('state-breaking');

    createdCatId = res.body.data._id;
  }, 30000);

  it('should retrieve category by slug', async () => {
    const res = await request(app).get('/api/v1/categories/slug/state-breaking');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('State Breaking');
  }, 30000);

  it('should toggle category status to inactive', async () => {
    const res = await request(app)
      .patch(`/api/v1/categories/${createdCatId}/status`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ isActive: false });

    expect(res.status).toBe(200);
    expect(res.body.data.isActive).toBe(false);
  }, 30000);

  it('should prevent deleting category referenced by published news', async () => {
    // Find a super admin user
    const superAdmin = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${superAdminToken}`);
    const authorId = superAdmin.body.data.user.id;

    // Create published news under this category
    const newsDoc = await News.create({
      title: 'Test Published News for Delete Check',
      slug: 'test-delete-check-news',
      content: 'Sample published content here',
      author: authorId,
      category: createdCatId,
      status: NewsStatus.PUBLISHED,
    });

    const res = await request(app)
      .delete(`/api/v1/categories/${createdCatId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('referenced by 1 published news articles');

    // Clean up test news and category
    await News.findByIdAndDelete(newsDoc._id);
    await Category.findByIdAndDelete(createdCatId);
  }, 30000);
});
