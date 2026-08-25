import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Weather } from '../modules/other-content/weather.model';

describe('Weather Service & Cache Suite (/api/v1/weather)', () => {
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
    await Weather.deleteMany({ locationName: /Lucknow-Test/ });
    await closeDatabase();
  });

  it('1. Fetch Weather for Specific City Publicly', async () => {
    const res = await request(app).get('/api/v1/weather?location=Lucknow-Test');
    expect(res.status).toBe(200);
    expect(res.body.data.data.locationName).toBe('Lucknow-Test');
    expect(res.body.data.data.temperature).toBeDefined();
  }, 30000);

  it('2. Fetch Weather by Path Parameter Location', async () => {
    const res = await request(app).get('/api/v1/weather/Delhi');
    expect(res.status).toBe(200);
    expect(res.body.data.data.temperature).toBeGreaterThan(0);
  }, 30000);

  it('3. Manual Weather Refresh by Super Admin', async () => {
    const res = await request(app)
      .post('/api/v1/weather/refresh')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ location: 'Lucknow-Test' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
