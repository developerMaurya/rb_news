import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('SEO Engine Suite (/api/v1/seo)', () => {
  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();
  }, 30000);

  afterAll(async () => {
    await closeDatabase();
  });

  it('1. Fetch Category SEO Metadata and Breadcrumb JSON-LD', async () => {
    const res = await request(app).get('/api/v1/seo/category/national');
    expect(res.status).toBe(200);
    expect(res.body.data.canonicalUrl).toContain('/category/national');
    expect(res.body.data.schema['@type']).toBe('BreadcrumbList');
  }, 30000);

  it('2. Fetch Generic SEO Metadata for Page', async () => {
    const res = await request(app).get('/api/v1/seo/page/about-us');
    expect(res.status).toBe(200);
    expect(res.body.data.robots).toBe('index, follow');
  }, 30000);
});
