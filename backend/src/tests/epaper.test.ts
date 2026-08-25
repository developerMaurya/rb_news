import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Epaper } from '../modules/special-content/epaper.model';

describe('E-paper Management Suite (/api/v1/epaper)', () => {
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
    await Epaper.deleteMany({ editionName: /Test-Lucknow/ });
    await closeDatabase();
  });

  let epaperId = '';
  const todayStr = new Date().toISOString().split('T')[0];

  it('1. Create and Publish E-paper Edition', async () => {
    const res = await request(app)
      .post('/api/v1/epaper')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'Jan Samvad Daily Lucknow Edition',
        editionName: 'Test-Lucknow Main',
        editionDate: todayStr,
        language: 'hi',
        pageCount: 16,
        status: 'PUBLISHED',
      });

    expect(res.status).toBe(201);
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.status).toBe('PUBLISHED');
    epaperId = res.body.data._id;
  }, 30000);

  it('2. Prevent Duplicate Published Edition for Same Date + Name', async () => {
    const res = await request(app)
      .post('/api/v1/epaper')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'Jan Samvad Duplicate Lucknow Edition',
        editionName: 'Test-Lucknow Main',
        editionDate: todayStr,
        status: 'PUBLISHED',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('already exists');
  }, 30000);

  it('3. Get Latest Published E-paper', async () => {
    const res = await request(app).get('/api/v1/epaper/latest');
    expect(res.status).toBe(200);
    expect(res.body.data.editionName).toBeDefined();
  }, 30000);

  it('4. Get E-paper by Date', async () => {
    const res = await request(app).get(`/api/v1/epaper/date/${todayStr}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  }, 30000);

  it('5. Delete or Archive E-paper', async () => {
    const res = await request(app)
      .delete(`/api/v1/epaper/${epaperId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
