import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { Job } from '../modules/other-content/job.model';

describe('Government Jobs Module Suite (/api/v1/jobs)', () => {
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
    await Job.deleteMany({ organization: /UP Public Service/ });
    await closeDatabase();
  });

  let jobId = '';

  it('1. Create Government Job Posting', async () => {
    const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'UPPSC Assistant Engineer Recruitment 2026',
        organization: 'UP Public Service Commission',
        description: 'Detailed notification for Assistant Engineer vacancies across UP state departments.',
        numberOfVacancies: 150,
        applicationMode: 'ONLINE',
        status: 'PUBLISHED',
        expiresAt: futureDate,
        isFeatured: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.slug).toContain('uppsc-assistant-engineer');
    jobId = res.body.data._id;
  }, 30000);

  it('2. Fetch Active Published Jobs Publicly', async () => {
    const res = await request(app).get('/api/v1/jobs');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  }, 30000);

  it('3. Fetch Job by Slug', async () => {
    const res = await request(app).get('/api/v1/jobs/slug/uppsc-assistant-engineer-recruitment-2026');
    expect(res.status).toBe(200);
    expect(res.body.data.organization).toContain('UP Public Service');
  }, 30000);

  it('4. Update Job Posting', async () => {
    const res = await request(app)
      .put(`/api/v1/jobs/${jobId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        numberOfVacancies: 180,
      });

    expect(res.status).toBe(200);
    expect(res.body.data.numberOfVacancies).toBe(180);
  }, 30000);

  it('5. Delete Job Posting', async () => {
    const res = await request(app)
      .delete(`/api/v1/jobs/${jobId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
