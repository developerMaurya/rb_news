import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { SystemRoles } from '../common/constants/roles';
import { User } from '../modules/users/user.model';

describe('User Management API Suite (/api/v1/users)', () => {
  let superAdminToken = '';
  const uniqueEmail = `editor_${Date.now()}@jansamvad.com`;

  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'superadmin@jansamvad.com',
      password: 'Admin@123456',
    });
    superAdminToken = loginRes.body.data.accessToken;
  }, 30000);

  afterAll(async () => {
    await User.deleteMany({ email: /editor_/ });
    await closeDatabase();
  });

  let createdUserId = '';

  it('should list users with pagination for authorized admin', async () => {
    const res = await request(app)
      .get('/api/v1/users?page=1&limit=10')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toBeDefined();
  }, 30000);

  it('should create a new user account with assigned role', async () => {
    const res = await request(app)
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        firstName: 'Editorial',
        lastName: 'Editor',
        email: uniqueEmail,
        password: 'EditorPassword@123',
        roleCodes: [SystemRoles.EDITOR],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.roleCodes).toContain(SystemRoles.EDITOR);

    createdUserId = res.body.data.id;
  }, 30000);

  it('should update user details', async () => {
    const res = await request(app)
      .put(`/api/v1/users/${createdUserId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        bio: 'Senior News Editor',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);

  it('should patch user status', async () => {
    const res = await request(app)
      .patch(`/api/v1/users/${createdUserId}/status`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        status: 'SUSPENDED',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('SUSPENDED');
  }, 30000);

  it('should prevent deleting the last active Super Admin', async () => {
    // Find Super Admin ID
    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${superAdminToken}`);
    const superAdminId = meRes.body.data.user.id;

    const res = await request(app)
      .delete(`/api/v1/users/${superAdminId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('last active Super Admin');
  }, 30000);
});
