// tests/setup.ts
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import request from 'supertest';
import app from '../src/app';

dotenv.config({ path: '.env' });

// Global variables for tests
declare global {
  var __testUserId__: string;
  var __jwt__: string;
}

beforeAll(async () => {
  // Connect to the DB (using existing MONGODB_URI)
  await mongoose.connect(process.env.MONGODB_URI as string, { serverSelectionTimeoutMS: 5000 });

  // Clean up users collection to avoid duplicates
  await mongoose.connection.collection('users').deleteMany({ email: /test_user_\d+@example.com/ });

  // Register a test user
  const email = `test_user_${Date.now()}@example.com`;
  const password = 'TestPass123';

  const signupRes = await request(app)
    .post('/api/v1/auth/signup')
    .send({ name: 'Test User', email, password, currency: 'USD' });

  if (signupRes.status !== 201) {
    throw new Error('Failed to create test user');
  }

  // Login to obtain JWT
  const loginRes = await request(app)
    .post('/api/v1/auth/login')
    .send({ email, password });

  if (loginRes.status !== 200) {
    throw new Error('Failed to login test user');
  }

  const { accessToken, user } = loginRes.body.data;
  (global as any).__jwt__ = accessToken;
  (global as any).__testUserId__ = user.id;
});

afterAll(async () => {
  // Clean up test user
  await mongoose.connection.collection('users').deleteMany({ email: /test_user_\d+@example.com/ });
  await mongoose.disconnect();
});
