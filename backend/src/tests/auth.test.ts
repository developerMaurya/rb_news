import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { User } from '../modules/users/user.model';
import { UserSession } from '../modules/auth/userSession.model';
import { seedDatabase } from '../scripts/seed';

describe('Authentication API Suite (/api/v1/auth)', () => {
  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();
  }, 30000);

  afterAll(async () => {
    await User.deleteMany({ email: { $ne: 'superadmin@jansamvad.com' } });
    await UserSession.deleteMany({});
    await closeDatabase();
  });

  const testUser = {
    firstName: 'Test',
    lastName: 'User',
    email: 'testuser@example.com',
    password: 'Password@123',
    phone: '9876543210',
  };

  let accessToken = '';
  let refreshToken = '';

  it('should register a new public user with USER role', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(testUser);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.roleCodes).toContain('USER');
    expect(res.body.data.user.roleCodes).not.toContain('SUPER_ADMIN');
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
  }, 30000);

  it('should prevent duplicate user registration', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(testUser);
    expect([400, 409]).toContain(res.status);
    expect(res.body.success).toBe(false);
  }, 30000);

  it('should login successfully with valid credentials', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();

    accessToken = res.body.data.accessToken;
    refreshToken = res.body.data.refreshToken;
  }, 30000);

  it('should fail login with invalid password', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: testUser.email,
      password: 'WrongPassword123',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  }, 30000);

  it('should retrieve authenticated user profile on GET /api/v1/auth/me', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testUser.email);
  }, 30000);

  it('should refresh access token using valid refresh token', async () => {
    const res = await request(app).post('/api/v1/auth/refresh').send({ refreshToken });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
  }, 30000);

  it('should change password successfully for authenticated user', async () => {
    const newPassword = 'NewPassword@123';
    const res = await request(app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        currentPassword: testUser.password,
        newPassword: newPassword,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);

  it('should logout active user session', async () => {
    const res = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
