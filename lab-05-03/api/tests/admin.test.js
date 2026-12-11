import { beforeEach, expect, test } from 'vitest';
import { api, loggedInOwner, resetDb } from './helpers.js';

beforeEach(resetDb);

const COOKING = '00000000-0000-4000-8000-000000000004'; // from seed.sql

test('orders move forward one step at a time', async () => {
  const owner = await loggedInOwner();
  await owner.patch(`/api/admin/orders/${COOKING}`).send({ status: 'delivered' }).expect(409);
  const res = await owner.patch(`/api/admin/orders/${COOKING}`).send({ status: 'ready' }).expect(200);
  expect(res.body.status).toBe('ready');
});

test('the owner can filter orders by status', async () => {
  const owner = await loggedInOwner();
  const res = await owner.get('/api/admin/orders?status=delivered').expect(200);
  expect(res.body.map((o) => o.name).sort()).toEqual(['Ada Okafor', 'Tunde Bakare']);
});

test('the owner can change a price and mark a dish sold out', async () => {
  const owner = await loggedInOwner();
  await owner.patch('/api/admin/menu/zobo').send({ price: 700 }).expect(200);
  await owner.patch('/api/admin/menu/jollof').send({ available: false }).expect(200);
  const menu = (await api().get('/api/menu')).body;
  expect(menu.find((d) => d.id === 'zobo').price).toBe(700);
  expect(menu.find((d) => d.id === 'jollof').available).toBe(false);
});

test('a price below ₦50 is refused', async () => {
  const owner = await loggedInOwner();
  const res = await owner.patch('/api/admin/menu/dodo').send({ price: 20 }).expect(400);
  expect(res.body.fields.price).toBe('Price must be at least ₦50');
});
