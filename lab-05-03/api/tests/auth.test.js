import { beforeEach, expect, test } from 'vitest';
import { api, loggedInOwner, pool, resetDb } from './helpers.js';

beforeEach(resetDb);

test('owner pages need a login', async () => {
  await api().get('/api/admin/orders').expect(401);
});

test('sign-up needs the right code', async () => {
  await api().post('/api/auth/signup')
    .send({ name: 'Eve', email: 'eve@example.com', password: 'long-enough-password', code: 'guess' })
    .expect(403);
});

test('the password is stored as a bcrypt hash, never as plain text', async () => {
  await loggedInOwner();
  const { rows } = await pool.query('SELECT password_hash FROM owners');
  expect(rows[0].password_hash).toMatch(/^\$2[aby]\$12\$/);
  expect(rows[0].password_hash).not.toContain('jollof');
});

test('login sets an HttpOnly cookie; logout ends the session', async () => {
  await loggedInOwner();
  const res = await api().post('/api/auth/login')
    .send({ email: 'TITI@example.com', password: 'jollof-and-dodo-2026' }).expect(200);
  const cookie = res.headers['set-cookie'][0];
  expect(cookie).toMatch(/bukka_session=.+; .*HttpOnly/);
  expect(cookie).toMatch(/SameSite=Lax/);

  await api().get('/api/auth/me').set('Cookie', cookie).expect(200);
  await api().post('/api/auth/logout').set('Cookie', cookie).expect(204);
  await api().get('/api/auth/me').set('Cookie', cookie).expect(401);
});

test('wrong password and unknown email get the same answer', async () => {
  await loggedInOwner();
  const wrong = await api().post('/api/auth/login').send({ email: 'titi@example.com', password: 'nope' }).expect(401);
  const unknown = await api().post('/api/auth/login').send({ email: 'who@example.com', password: 'nope' }).expect(401);
  expect(wrong.body).toEqual(unknown.body);
});
