import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { GovernmentScheme } from '../modules/other-content/scheme.model';

describe('Government Schemes Module Suite (/api/v1/schemes)', () => {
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
    await GovernmentScheme.deleteMany({ department: /Department of Agriculture/ });
    await closeDatabase();
  });

  let schemeId = '';

  it('1. Create Published Government Scheme', async () => {
    const res = await request(app)
      .post('/api/v1/schemes')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'PM Kisan Samman Nidhi Yojana 2026',
        department: 'Department of Agriculture UP',
        description: 'Financial support scheme providing 6000 rupees per year to eligible farmers.',
        benefits: 'Direct bank transfer of 2000 INR every 4 months.',
        eligibility: 'Small and marginal farmers holding cultivable land.',
        status: 'PUBLISHED',
        isFeatured: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.slug).toContain('pm-kisan-samman-nidhi');
    schemeId = res.body.data._id;
  }, 30000);

  it('2. Fetch Published Schemes Publicly', async () => {
    const res = await request(app).get('/api/v1/schemes');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  }, 30000);

  it('3. Fetch Scheme by Slug', async () => {
    const res = await request(app).get('/api/v1/schemes/slug/pm-kisan-samman-nidhi-yojana-2026');
    expect(res.status).toBe(200);
    expect(res.body.data.department).toContain('Department of Agriculture');
  }, 30000);

  it('4. Update Government Scheme', async () => {
    const res = await request(app)
      .put(`/api/v1/schemes/${schemeId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        helpline: '1800-115-526',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.helpline).toBe('1800-115-526');
  }, 30000);

  it('5. Delete Government Scheme', async () => {
    const res = await request(app)
      .delete(`/api/v1/schemes/${schemeId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
