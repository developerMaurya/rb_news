import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Horoscope } from '../modules/other-content/horoscope.model';

describe('Horoscope Module Suite (/api/v1/horoscope)', () => {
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
    await Horoscope.deleteMany({ prediction: /Test Aries prediction/ });
    await closeDatabase();
  });

  let horoscopeId = '';
  const todayStr = new Date().toISOString().split('T')[0];

  it('1. Create Published Horoscope Prediction', async () => {
    const res = await request(app)
      .post('/api/v1/horoscope')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        zodiacSign: 'ARIES',
        date: todayStr,
        title: 'Aries Daily Horoscope (मेष राशिफल)',
        prediction: 'Test Aries prediction: Today brings excellent career opportunities.',
        career: 'Promotions expected in office.',
        finance: 'Profitable day for investments.',
        luckyNumber: 7,
        luckyColor: 'Red',
        rating: 5,
        status: 'PUBLISHED',
      });

    expect(res.status).toBe(201);
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.signHindi).toBe('मेष');
    horoscopeId = res.body.data._id;
  }, 30000);

  it('2. Prevent Duplicate Horoscope for Same Date + ZodiacSign', async () => {
    const res = await request(app)
      .post('/api/v1/horoscope')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        zodiacSign: 'ARIES',
        date: todayStr,
        prediction: 'Duplicate Aries prediction attempt.',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('already exists');
  }, 30000);

  it('3. Fetch Horoscope by Zodiac Sign Publicly', async () => {
    const res = await request(app).get('/api/v1/horoscope/ARIES');
    expect(res.status).toBe(200);
    expect(res.body.data.prediction).toContain('Test Aries prediction');
  }, 30000);

  it('4. Fetch All Horoscopes by Date', async () => {
    const res = await request(app).get(`/api/v1/horoscope/date/${todayStr}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  }, 30000);

  it('5. Delete Horoscope Prediction', async () => {
    const res = await request(app)
      .delete(`/api/v1/horoscope/${horoscopeId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
