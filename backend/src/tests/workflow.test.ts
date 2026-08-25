import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Category } from '../modules/categories/category.model';
import { News, NewsStatus } from '../modules/news/news.model';

describe('Editorial Workflow & Revisions API Suite', () => {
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

    const cat = await Category.findOne({ slug: 'national' });
    if (cat) categoryId = cat._id.toString();
  }, 30000);

  afterAll(async () => {
    await News.deleteMany({ title: /Workflow Test News/ });
    await closeDatabase();
  });

  let articleId = '';
  let articleSlug = '';

  it('1. Create News Draft', async () => {
    const token = await getSuperAdminToken();
    const res = await request(app)
      .post('/api/v1/news')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Workflow Test News Article',
        shortDescription: 'Article under editorial workflow testing',
        content: 'Detailed content body for testing all editorial state transitions.',
        category: categoryId,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe(NewsStatus.DRAFT);
    articleId = res.body.data.id;
    articleSlug = res.body.data.slug;
  }, 30000);

  it('2. Submit News Draft for Review', async () => {
    const token = await getSuperAdminToken();
    const res = await request(app)
      .post(`/api/v1/news/${articleId}/submit`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(NewsStatus.SUBMITTED);
  }, 30000);

  it('3. Move News to IN_REVIEW status', async () => {
    const token = await getSuperAdminToken();
    const res = await request(app)
      .post(`/api/v1/news/${articleId}/review`)
      .set('Authorization', `Bearer ${token}`)
      .send({ editorNotes: 'Checking facts and sources' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(NewsStatus.IN_REVIEW);
    expect(res.body.data.editorNotes).toBe('Checking facts and sources');
  }, 30000);

  it('4. Fail Rejection without Reason', async () => {
    const token = await getSuperAdminToken();
    const res = await request(app)
      .post(`/api/v1/news/${articleId}/reject`)
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect([400, 422]).toContain(res.status);
    expect(res.body.success).toBe(false);
  }, 30000);

  it('5. Reject News with Reason', async () => {
    const token = await getSuperAdminToken();
    const res = await request(app)
      .post(`/api/v1/news/${articleId}/reject`)
      .set('Authorization', `Bearer ${token}`)
      .send({ reason: 'Please update the source citation in the second paragraph.' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(NewsStatus.REJECTED);
    expect(res.body.data.rejectionReason).toBe('Please update the source citation in the second paragraph.');
  }, 30000);

  it('6. Re-submit Rejected News', async () => {
    const token = await getSuperAdminToken();
    const res = await request(app)
      .post(`/api/v1/news/${articleId}/submit`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(NewsStatus.SUBMITTED);
  }, 30000);

  it('7. Approve News', async () => {
    const token = await getSuperAdminToken();
    const res = await request(app)
      .post(`/api/v1/news/${articleId}/approve`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(NewsStatus.APPROVED);
  }, 30000);

  it('8. Fail publishing non-APPROVED news invalid transition (from DRAFT)', async () => {
    const token = await getSuperAdminToken();
    const draftRes = await request(app)
      .post('/api/v1/news')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Workflow Test News Draft Fail',
        content: 'Draft content for testing invalid publish transition.',
        category: categoryId,
      });

    const res = await request(app)
      .post(`/api/v1/news/${draftRes.body.data.id}/publish`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('must be APPROVED first');
  }, 30000);

  it('9. Publish Approved News', async () => {
    const token = await getSuperAdminToken();
    const res = await request(app)
      .post(`/api/v1/news/${articleId}/publish`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(NewsStatus.PUBLISHED);
    expect(res.body.data.publishedAt).toBeDefined();
  }, 30000);

  it('10. Retrieve Published News via Public API (Sanitized Public DTO)', async () => {
    const res = await request(app).get(`/api/v1/news/slug/${articleSlug}`);
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Workflow Test News Article');
    expect(res.body.data.status).toBeUndefined(); // Public DTO hides status & rejection reason!
    expect(res.body.data.rejectionReason).toBeUndefined();
  }, 30000);

  it('11. Update Published News and Verify Revision Snapshot', async () => {
    const token = await getSuperAdminToken();
    const updateRes = await request(app)
      .put(`/api/v1/news/${articleId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Workflow Test News Article Updated',
        changeSummary: 'Title updated for accuracy',
      });

    expect(updateRes.status).toBe(200);

    const revisionsRes = await request(app)
      .get(`/api/v1/news/${articleId}/revisions`)
      .set('Authorization', `Bearer ${token}`);

    expect(revisionsRes.status).toBe(200);
    expect(Array.isArray(revisionsRes.body.data)).toBe(true);
    expect(revisionsRes.body.data.length).toBeGreaterThan(0);
    expect(revisionsRes.body.data[0].version).toBe(1);
  }, 30000);

  it('12. Unpublish News', async () => {
    const token = await getSuperAdminToken();
    const res = await request(app)
      .post(`/api/v1/news/${articleId}/unpublish`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(NewsStatus.APPROVED);
  }, 30000);

  it('13. Archive News', async () => {
    const token = await getSuperAdminToken();
    const res = await request(app)
      .post(`/api/v1/news/${articleId}/archive`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(NewsStatus.ARCHIVED);
  }, 30000);
});
