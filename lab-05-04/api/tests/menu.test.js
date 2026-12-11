import { beforeEach, expect, test } from 'vitest';
import { api, resetDb } from './helpers.js';

beforeEach(resetDb);

test('GET /api/menu lists every dish', async () => {
  const res = await api().get('/api/menu').expect(200);
  expect(res.body).toHaveLength(9);
  expect(res.body.find((d) => d.id === 'jollof')).toMatchObject({ price: 3500, available: true });
});

test('GET /api/menu/:id returns 404 for an unknown dish', async () => {
  const res = await api().get('/api/menu/suya').expect(404);
  expect(res.body).toEqual({ error: 'Dish not found' });
});

test('an SQL injection attempt is treated as plain text', async () => {
  await api().get("/api/menu/jollof' OR '1'='1").expect(404);
});
