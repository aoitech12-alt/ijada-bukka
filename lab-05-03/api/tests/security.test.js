import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { api, loggedInOwner, pool, resetDb } from './helpers.js';

beforeEach(resetDb);
afterEach(() => vi.restoreAllMocks());

test('responses carry security headers', async () => {
  const res = await api().get('/api/health');
  expect(res.headers['x-content-type-options']).toBe('nosniff');
  expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
  expect(res.headers['x-powered-by']).toBeUndefined();
});

test('a request from another website is refused', async () => {
  const owner = await loggedInOwner();
  await owner.patch('/api/admin/menu/zobo').set('Origin', 'https://evil.example').send({ price: 1 }).expect(403);
  await owner.patch('/api/admin/menu/zobo').set('Origin', process.env.APP_URL).send({ price: 700 }).expect(200);
});

test('the 11th login attempt in 15 minutes is blocked', async () => {
  for (let i = 0; i < 10; i++) {
    await api().post('/api/auth/login').send({ email: 'x@example.com', password: 'guess' }).expect(401);
  }
  const res = await api().post('/api/auth/login').send({ email: 'x@example.com', password: 'guess' }).expect(429);
  expect(res.body.error).toMatch(/Too many login attempts/);
}, 30_000); // 11 slow password checks

test('one account gets 20 login attempts an hour, whatever the address', async () => {
  // A different visitor address each time, as a proxy would pass it on.
  const attempt = (i) => api().post('/api/auth/login')
    .set('X-Forwarded-For', `198.51.100.${i}`)
    .send({ email: 'Titi@Example.com', password: 'guess' });
  for (let i = 1; i <= 20; i++) await attempt(i).expect(401);
  const res = await attempt(21).expect(429);
  expect(res.body.error).toMatch(/for this account/);
}, 30_000); // 21 slow password checks (bcrypt is slow on purpose)

test('a server error shows the visitor nothing internal', async () => {
  // Make the database fail with a message full of secrets.
  vi.spyOn(pool, 'query').mockRejectedValueOnce(new Error('connect failed: postgres://admin:S3cret@db:5432'));
  vi.spyOn(console, 'error').mockImplementation(() => {}); // keep the test output clean
  const res = await api().get('/api/menu').expect(500);
  expect(res.body).toEqual({ error: 'Something went wrong on our side' });
});
