import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('Sitemap Index & Robots.txt Suite (/sitemap.xml, /robots.txt)', () => {
  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();
  }, 30000);

  afterAll(async () => {
    await closeDatabase();
  });

  it('1. Fetch Master Sitemap Index XML', async () => {
    const res = await request(app).get('/sitemap.xml');
    expect(res.status).toBe(200);
    expect(res.header['content-type']).toContain('application/xml');
    expect(res.text).toContain('<sitemapindex');
    expect(res.text).toContain('sitemap-news.xml');
  }, 30000);

  it('2. Fetch News Sub-Sitemap XML', async () => {
    const res = await request(app).get('/sitemap-news.xml');
    expect(res.status).toBe(200);
    expect(res.header['content-type']).toContain('application/xml');
    expect(res.text).toContain('<urlset');
  }, 30000);

  it('3. Fetch Robots.txt File', async () => {
    const res = await request(app).get('/robots.txt');
    expect(res.status).toBe(200);
    expect(res.header['content-type']).toContain('text/plain');
    expect(res.text).toContain('Disallow: /api/v1/platform-settings/');
    expect(res.text).toContain('Sitemap:');
  }, 30000);
});
