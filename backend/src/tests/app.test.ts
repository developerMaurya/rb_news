import request from 'supertest';
import app from '../app';

describe('Application Core Routes & Error Handling', () => {
  it('should return API information on root route GET /', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.version).toBe('v1');
  }, 30000);

  it('should handle 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/unknown-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.errorCode).toBe('NOT_FOUND');
  }, 30000);
});
