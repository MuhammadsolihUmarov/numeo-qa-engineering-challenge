import { test, expect } from '@playwright/test';

test.describe('Authentication API', () => {
  test.describe('POST /api/auth/login', () => {
    test('should authenticate with valid credentials', async ({ request }) => {
      const res = await request.post('/api/auth/login', {
        data: { username: 'admin', password: 'admin123' },
      });

      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty('token');
      expect(body.user).toMatchObject({
        username: 'admin',
        role: 'admin',
      });
      expect(body.user).not.toHaveProperty('password');
    });

    test('should authenticate regular user', async ({ request }) => {
      const res = await request.post('/api/auth/login', {
        data: { username: 'user', password: 'user123' },
      });

      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.user.role).toBe('user');
    });

    test('should reject invalid password', async ({ request }) => {
      const res = await request.post('/api/auth/login', {
        data: { username: 'admin', password: 'wrong' },
      });

      expect(res.status()).toBe(401);
      const body = await res.json();
      expect(body.error).toBe('Invalid credentials');
    });

    test('should reject non-existent user', async ({ request }) => {
      const res = await request.post('/api/auth/login', {
        data: { username: 'nobody', password: 'pass' },
      });

      expect(res.status()).toBe(401);
    });

    test('should require username and password', async ({ request }) => {
      const res = await request.post('/api/auth/login', {
        data: {},
      });

      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.error).toContain('required');
    });

    test('should require password field', async ({ request }) => {
      const res = await request.post('/api/auth/login', {
        data: { username: 'admin' },
      });

      expect(res.status()).toBe(400);
    });
  });

  test.describe('Authorization', () => {
    test('should reject requests without token', async ({ request }) => {
      const res = await request.get('/api/tasks');
      expect(res.status()).toBe(401);
    });

    test('should reject requests with invalid token', async ({ request }) => {
      const res = await request.get('/api/tasks', {
        headers: { Authorization: 'Bearer invalid-token-here' },
      });

      expect(res.status()).toBe(401);
      const body = await res.json();
      expect(body.error).toBe('Invalid token');
    });

    test('should reject requests with malformed auth header', async ({ request }) => {
      const res = await request.get('/api/tasks', {
        headers: { Authorization: 'NotBearer token' },
      });

      expect(res.status()).toBe(401);
    });
  });
});
