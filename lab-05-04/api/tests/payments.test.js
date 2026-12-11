import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createHmac } from 'node:crypto';
import { api, pool, resetDb } from './helpers.js';

beforeEach(resetDb);
afterEach(() => vi.restoreAllMocks());

const onlineOrder = {
  name: 'Ngozi Eze',
  phone: '08099887766',
  fulfilment: 'pickup',
  payment: 'paystack',
  email: 'ngozi@example.com',
  items: [{ id: 'jollof', quantity: 2 }],
};

// Pretend to be Paystack: we never call the real API in tests.
function fakePaystack(data) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ status: true, message: 'ok', data }), { status: 200 }),
  );
}

const sign = (body) =>
  createHmac('sha512', process.env.PAYSTACK_SECRET_KEY).update(body).digest('hex');

test('paying online needs an email', async () => {
  const { email: _, ...noEmail } = onlineOrder;
  const res = await api().post('/api/orders').send(noEmail).expect(400);
  expect(res.body.fields.email).toBe('Paystack needs an email for your receipt');
});

test('starting a payment asks Paystack for the total in kobo', async () => {
  const order = (await api().post('/api/orders').send(onlineOrder).expect(201)).body;
  const fetch = fakePaystack({ authorization_url: 'https://checkout.paystack.com/abc123' });

  const res = await api().post(`/api/orders/${order.id}/pay`).expect(200);
  expect(res.body.url).toBe('https://checkout.paystack.com/abc123');

  const [url, options] = fetch.mock.calls[0];
  expect(url).toBe('https://api.paystack.co/transaction/initialize');
  expect(JSON.parse(options.body)).toMatchObject({ amount: 700000, currency: 'NGN', email: 'ngozi@example.com' });
});

test('a correctly signed webhook marks the order paid, once', async () => {
  const order = (await api().post('/api/orders').send(onlineOrder).expect(201)).body;
  fakePaystack({ authorization_url: 'https://checkout.paystack.com/x' });
  await api().post(`/api/orders/${order.id}/pay`).expect(200);
  const { rows } = await pool.query('SELECT paystack_reference FROM orders WHERE id = $1', [order.id]);

  const body = JSON.stringify({
    event: 'charge.success',
    data: { reference: rows[0].paystack_reference, status: 'success', amount: 700000, currency: 'NGN' },
  });
  for (let i = 0; i < 2; i++) { // Paystack may send the same event twice
    await api().post('/api/paystack/webhook')
      .set('Content-Type', 'application/json').set('x-paystack-signature', sign(body))
      .send(body).expect(200);
  }
  const paid = (await api().get(`/api/orders/${order.id}`)).body;
  expect(paid.paymentStatus).toBe('paid');
});

test('a webhook with a bad signature is refused', async () => {
  const body = JSON.stringify({ event: 'charge.success', data: { reference: 'x' } });
  await api().post('/api/paystack/webhook')
    .set('Content-Type', 'application/json').set('x-paystack-signature', 'forged')
    .send(body).expect(401);
});

test('a payment for the wrong amount does not mark the order paid', async () => {
  const order = (await api().post('/api/orders').send(onlineOrder).expect(201)).body;
  fakePaystack({ authorization_url: 'https://checkout.paystack.com/x' });
  await api().post(`/api/orders/${order.id}/pay`).expect(200);
  const { rows } = await pool.query('SELECT paystack_reference FROM orders WHERE id = $1', [order.id]);

  // The customer paid ₦100 instead of ₦7,000
  fakePaystack({ reference: rows[0].paystack_reference, status: 'success', amount: 10000, currency: 'NGN' });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const res = await api().post(`/api/orders/${order.id}/verify-payment`).expect(200);
  expect(res.body.paymentStatus).toBe('unpaid');
});

test('cash orders cannot be sent to Paystack', async () => {
  const order = (await api().post('/api/orders').send({ ...onlineOrder, payment: 'cash' }).expect(201)).body;
  await api().post(`/api/orders/${order.id}/pay`).expect(400);
});
