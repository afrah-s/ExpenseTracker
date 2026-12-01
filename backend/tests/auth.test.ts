import request from 'supertest';
import app from '../src/app';

describe('Auth Endpoints', () => {
  const testEmail = `auth_test_${Date.now()}@example.com`;
  const password = 'TestPass123';
  let accessToken: string;
  let refreshToken: string;
  let userId: string;

  it('should signup a new user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/signup')
      .send({ name: 'Auth Test', email: testEmail, password, currency: 'USD' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toBeDefined();
    userId = res.body.data.user.id;
  });

  it('should not allow duplicate signup', async () => {
    const res = await request(app)
      .post('/api/v1/auth/signup')
      .send({ name: 'Dup', email: testEmail, password, currency: 'USD' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should login with correct credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: testEmail, password });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    accessToken = res.body.data.accessToken;
    // Store refresh token cookie for later use
    const rawCookies = res.headers['set-cookie'];
    expect(rawCookies).toBeDefined();
    // Normalize the header shape before searching for the refresh cookie.
    const cookieHeaders = Array.isArray(rawCookies) ? rawCookies : rawCookies ? [rawCookies] : [];
    const refreshCookie = cookieHeaders
      .find((cookie) => cookie.startsWith('refreshToken='))
      ?.match(/refreshToken=[^;]+/)?.[0];
    expect(refreshCookie).toBeDefined();
    // Save the raw cookie string for the refresh request
    refreshToken = refreshCookie as string;
    expect(accessToken).toBeDefined();
  });

  it('should reject login with wrong password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: testEmail, password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should refresh token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', refreshToken as string)
      .send();
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
  });

  it('should logout', async () => {
    const res = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`)
      .send();
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
