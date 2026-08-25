import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';

describe('RBAC & Permission Enforcement Suite', () => {
  let superAdminToken = '';
  let normalUserToken = '';

  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();

    const superAdminRes = await request(app).post('/api/v1/auth/login').send({
      email: 'superadmin@jansamvad.com',
      password: 'Admin@123456',
    });
    superAdminToken = superAdminRes.body.data.accessToken;

    let userRes = await request(app).post('/api/v1/auth/login').send({
      email: 'normaluser@example.com',
      password: 'User@123456',
    });

    if (userRes.status !== 200 || !userRes.body.data) {
      await request(app).post('/api/v1/auth/register').send({
        firstName: 'Normal',
        lastName: 'User',
        email: 'normaluser@example.com',
        password: 'User@123456',
      });
      userRes = await request(app).post('/api/v1/auth/login').send({
        email: 'normaluser@example.com',
        password: 'User@123456',
      });
    }

    normalUserToken = userRes.body.data.accessToken;
  }, 30000);

  afterAll(async () => {
    await closeDatabase();
  });

  it('should return 401 Unauthorized when requesting protected endpoints without token', async () => {
    const res = await request(app).get('/api/v1/users');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  }, 30000);

  it('should return 403 Forbidden when normal user accesses Super Admin platform settings', async () => {
    const res = await request(app)
      .get('/api/v1/platform-settings')
      .set('Authorization', `Bearer ${normalUserToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  }, 30000);

  it('should allow Super Admin to access platform settings', async () => {
    const res = await request(app)
      .get('/api/v1/platform-settings')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
