import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Tag } from '../modules/tags/tag.model';

describe('Tags API Suite (/api/v1/tags)', () => {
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
    await Tag.deleteMany({ slug: /test-tag-/ });
    await closeDatabase();
  });

  let createdTagId = '';
  const tagName = `Test Tag ${Date.now()}`;

  it('should list active tags', async () => {
    const res = await request(app).get('/api/v1/tags');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  }, 30000);

  it('should create a new tag', async () => {
    const res = await request(app)
      .post('/api/v1/tags')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: tagName,
        nameHindi: 'परीक्षण टैग',
        description: 'Test tag description',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe(tagName);

    createdTagId = res.body.data._id;
  }, 30000);

  it('should retrieve tag by ID', async () => {
    const res = await request(app).get(`/api/v1/tags/${createdTagId}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);

  it('should delete a tag', async () => {
    const res = await request(app)
      .delete(`/api/v1/tags/${createdTagId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
