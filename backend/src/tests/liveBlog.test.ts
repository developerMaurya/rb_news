import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { LiveBlog } from '../modules/special-content/liveBlog.model';

describe('Live Blog Engine Suite (/api/v1/live-blogs)', () => {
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
    await LiveBlog.deleteMany({ title: /Test Live Blog/ });
    await closeDatabase();
  });

  let liveBlogId = '';
  let postId = '';

  it('1. Create Live Blog Draft', async () => {
    const res = await request(app)
      .post('/api/v1/live-blogs')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'Test Live Blog: Assembly Budget Session 2026',
        description: 'Live continuous coverage of state budget announcement',
      });

    expect(res.status).toBe(201);
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.slug).toContain('assembly-budget-session');
    liveBlogId = res.body.data._id;
  }, 30000);

  it('2. Start Live Blog (Move to LIVE)', async () => {
    const res = await request(app)
      .post(`/api/v1/live-blogs/${liveBlogId}/start`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('LIVE');
    expect(res.body.data.isLive).toBe(true);
  }, 30000);

  it('3. Add Live Update Post', async () => {
    const res = await request(app)
      .post(`/api/v1/live-blogs/${liveBlogId}/posts`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'Finance Minister Begins Speech',
        content: 'The Finance Minister has presented the annual budget for agriculture.',
        isPinned: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.isPinned).toBe(true);
    postId = res.body.data._id;
  }, 30000);

  it('4. Get Public Live Blog Posts', async () => {
    const res = await request(app).get(`/api/v1/live-blogs/${liveBlogId}/posts`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  }, 30000);

  it('5. Unpin Live Blog Post', async () => {
    const res = await request(app)
      .post(`/api/v1/live-blogs/${liveBlogId}/posts/${postId}/unpin`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.isPinned).toBe(false);
  }, 30000);

  it('6. End Live Blog Session', async () => {
    const res = await request(app)
      .post(`/api/v1/live-blogs/${liveBlogId}/end`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ENDED');
    expect(res.body.data.isLive).toBe(false);
  }, 30000);

  it('7. Delete Live Blog', async () => {
    const res = await request(app)
      .delete(`/api/v1/live-blogs/${liveBlogId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
