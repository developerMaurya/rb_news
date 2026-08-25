import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';

describe('Health & System Readiness Suite (/api/v1/health)', () => {
  beforeAll(async () => {
    await connectDatabase();
  }, 30000);

  afterAll(async () => {
    await closeDatabase();
  });

  it('1. Process Liveness Check (/health)', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
  }, 30000);

  it('2. Process Liveness Check Sub-path (/health/live)', async () => {
    const res = await request(app).get('/api/v1/health/live');

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('live');
  }, 30000);

  it('3. Database Readiness Check (/health/ready)', async () => {
    const res = await request(app).get('/api/v1/health/ready');

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ready');
    expect(res.body.data.dependencies.database.status).toBe('connected');
  }, 30000);
});
