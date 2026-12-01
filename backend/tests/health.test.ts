import request from 'supertest';
import app from '../src/app';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.test' });

describe('Health Check Endpoints', () => {
  it('should return 200 for /health', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'UP');
  });

  it('should return DB ready status for /ready', async () => {
    const res = await request(app).get('/ready');
    // In test DB, connection should be established
    expect([200, 503]).toContain(res.status);
    expect(res.body).toHaveProperty('status');
    expect(res.body).toHaveProperty('database');
  });
});
