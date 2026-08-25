import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Category } from '../modules/categories/category.model';
import { News, NewsStatus } from '../modules/news/news.model';
import { generateUniqueSlug } from '../common/utils/slug';

describe('News Core API Suite (/api/v1/news)', () => {
  let categoryId = '';
  const timestamp = Date.now();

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
    await News.deleteMany({ title: /Test News Core/ });
    await closeDatabase();
  });

  it('should generate Hindi Unicode slugs with collision suffixes accurately', async () => {
    const token = await getSuperAdminToken();
    const hindiTitle = `उत्तर प्रदेश चुनाव ${timestamp}`;
    const slug1 = await generateUniqueSlug(News, hindiTitle);
    expect(slug1).toContain(`उत्तर-प्रदेश-चुनाव-${timestamp}`);

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    const authorId = meRes.body.data.user.id;

    await News.create({
      title: hindiTitle,
      slug: slug1,
      content: 'Sample content for collision check',
      author: authorId,
      category: categoryId,
      status: NewsStatus.DRAFT,
    });

    const slug2 = await generateUniqueSlug(News, hindiTitle);
    expect(slug2).toBe(`${slug1}-2`);
  }, 30000);

  it('should create a news draft and manage public vs admin DTO visibility', async () => {
    const token = await getSuperAdminToken();
    const createRes = await request(app)
      .post('/api/v1/news')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: `Test News Core ${timestamp}`,
        shortDescription: 'Short description of news',
        content: 'Comprehensive content body for testing news core module functionality.',
        category: categoryId,
        isBreaking: true,
        isFeatured: false,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    expect(createRes.body.data.status).toBe(NewsStatus.DRAFT);
    const draftId = createRes.body.data.id;

    // Public list query should HIDE draft content
    const publicRes = await request(app).get('/api/v1/news');
    expect(publicRes.status).toBe(200);
    const publicMatch = publicRes.body.data.find((item: any) => item.id === draftId);
    expect(publicMatch).toBeUndefined();

    // Admin direct query by ID should RETURN draft content with status
    const adminRes = await request(app)
      .get(`/api/v1/news/${draftId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(adminRes.status).toBe(200);
    expect(adminRes.body.success).toBe(true);
    expect(adminRes.body.data.id).toBe(draftId);
    expect(adminRes.body.data.status).toBe('DRAFT');

    // Public view count increment
    const viewRes = await request(app).post(`/api/v1/news/${draftId}/views`);
    expect(viewRes.status).toBe(200);
    expect(viewRes.body.data.views).toBeGreaterThan(0);
  }, 30000);
});
