import request from 'supertest';
import app from '../app';

describe('GET /api/v1/health', () => {
  it('should return 200 and healthy status format', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('API is healthy');
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.timestamp).toBeDefined();
  }, 30000);
});
