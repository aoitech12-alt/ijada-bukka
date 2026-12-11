import { beforeEach, expect, test } from 'vitest';
import { api, pool, resetDb } from './helpers.js';

beforeEach(resetDb);

const order = {
  name: 'Ngozi Eze',
  phone: '08099887766',
  fulfilment: 'delivery',
  address: '7 Ojuelegba Road, Surulere',
  items: [{ id: 'jollof', quantity: 2 }, { id: 'chapman', quantity: 2 }],
};

test('places an order and works out the total on the server', async () => {
  const res = await api().post('/api/orders').send({ ...order, total: 1 }).expect(201);
  expect(res.body).toMatchObject({ subtotal: 10000, delivery: 1000, total: 11000, status: 'new' });
  expect(res.headers.location).toBe(`/api/orders/${res.body.id}`);

  const again = await api().get(`/api/orders/${res.body.id}`).expect(200);
  expect(again.body.lines).toHaveLength(2);
});

test('delivery is free from ₦15,000', async () => {
  const res = await api().post('/api/orders')
    .send({ ...order, items: [{ id: 'pounded-yam', quantity: 4 }] }).expect(201);
  expect(res.body).toMatchObject({ subtotal: 18000, delivery: 0, total: 18000 });
});

test('rejects bad input with a message per field', async () => {
  const res = await api().post('/api/orders')
    .send({ name: 'A', phone: '123', fulfilment: 'delivery', items: [] }).expect(400);
  expect(Object.keys(res.body.fields).sort()).toEqual(['address', 'items', 'name', 'phone']);
});

test('a sold-out dish is refused and nothing is saved', async () => {
  const before = await pool.query('SELECT count(*)::int AS n FROM orders');
  await api().post('/api/orders').send({ ...order, items: [{ id: 'ofada', quantity: 1 }] }).expect(400);
  const after = await pool.query('SELECT count(*)::int AS n FROM orders');
  expect(after.rows[0].n).toBe(before.rows[0].n);
});

test('the same phone number reuses the customer and updates the name', async () => {
  await api().post('/api/orders').send({ ...order, phone: '08031234567', name: 'Ada O. Okafor' }).expect(201);
  const { rows } = await pool.query("SELECT name FROM customers WHERE phone = '08031234567'");
  expect(rows).toEqual([{ name: 'Ada O. Okafor' }]);
});

test('an unknown or badly formed order id is a 404', async () => {
  await api().get('/api/orders/not-a-uuid').expect(404);
  await api().get('/api/orders/00000000-0000-4000-8000-000000000999').expect(404);
});
