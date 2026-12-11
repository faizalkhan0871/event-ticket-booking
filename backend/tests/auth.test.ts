import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, buildTestContext } from './helpers';

describe('Auth API', () => {
  let ctx: ReturnType<typeof buildTestContext>;
  beforeEach(() => {
    ctx = buildTestContext();
  });

  const user = { name: 'Asha', email: 'asha@example.com', password: 'password123' };

  describe('POST /api/auth/register', () => {
    it('creates a user and returns a token without exposing the password', async () => {
      const res = await ctx.api.post('/api/auth/register').send(user);

      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toEqual({
        id: expect.any(Number),
        name: 'Asha',
        email: 'asha@example.com',
        role: 'user',
      });
    });

    it('stores a hash instead of the plain password', async () => {
      await ctx.api.post('/api/auth/register').send(user);

      const row = ctx.db.prepare('SELECT password_hash FROM users').get() as { password_hash: string };
      expect(row.password_hash).not.toContain('password123');
    });

    it('rejects an email that is already registered, ignoring case', async () => {
      await ctx.api.post('/api/auth/register').send(user);

      const res = await ctx.api
        .post('/api/auth/register')
        .send({ ...user, email: 'ASHA@example.com' });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already registered/i);
    });

    it.each([
      ['missing name', { ...user, name: '  ' }],
      ['invalid email', { ...user, email: 'not-an-email' }],
      ['short password', { ...user, password: '123' }],
    ])('rejects %s', async (_label, body) => {
      const res = await ctx.api.post('/api/auth/register').send(body);

      expect(res.status).toBe(400);
      expect(res.body.error).toEqual(expect.any(String));
    });

    it('never lets a caller register themselves as admin', async () => {
      const res = await ctx.api.post('/api/auth/register').send({ ...user, role: 'admin' });

      expect(res.body.user.role).toBe('user');
    });

    it('answers malformed JSON with 400', async () => {
      const res = await ctx.api
        .post('/api/auth/register')
        .set('Content-Type', 'application/json')
        .send('{bad');

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await ctx.api.post('/api/auth/register').send(user);
    });

    it('returns a token for valid credentials', async () => {
      const res = await ctx.api
        .post('/api/auth/login')
        .send({ email: user.email, password: user.password });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
    });

    it.each([
      ['a wrong password', { email: user.email, password: 'wrong-password' }],
      ['an unknown email', { email: 'nobody@example.com', password: user.password }],
    ])('rejects %s with the same message', async (_label, body) => {
      const res = await ctx.api.post('/api/auth/login').send(body);

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Invalid email or password');
    });
  });

  describe('protected routes', () => {
    it('requires a token', async () => {
      const res = await ctx.api.get('/api/events');

      expect(res.status).toBe(401);
    });

    it('rejects a forged token', async () => {
      const res = await ctx.api.get('/api/events').set(bearer('abc.def.ghi'));

      expect(res.status).toBe(401);
    });
  });
});

describe('oversized requests', () => {
  it('answers a body over the size limit with 413', async () => {
    const res = await buildTestContext()
      .api.post('/api/auth/register')
      .send({ name: 'x'.repeat(20_000) });

    expect(res.status).toBe(413);
  });
});
