import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('registers a new user and returns a token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'user@test.com', password: 'secret123' });

      expect(res.status).toBe(201);
      expect(res.body.user.email).toBe('user@test.com');
      expect(res.body.user.role).toBe('user');
      expect(res.body.token).toBeDefined();
    });

    it('registers an admin user when role is admin', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'admin@test.com', password: 'secret123', role: 'admin' });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('admin');
    });

    it('rejects duplicate email', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ email: 'dup@test.com', password: 'secret123' });

      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'dup@test.com', password: 'other123' });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already registered/i);
    });

    it('rejects short password', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'short@test.com', password: '123' });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ email: 'login@test.com', password: 'secret123' });
    });

    it('logs in with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@test.com', password: 'secret123' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('login@test.com');
    });

    it('rejects invalid password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@test.com', password: 'wrongpass' });

      expect(res.status).toBe(401);
    });

    it('rejects unknown email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'unknown@test.com', password: 'secret123' });

      expect(res.status).toBe(401);
    });
  });
});
