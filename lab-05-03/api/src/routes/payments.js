import { Router } from 'express';
import express from 'express';
import { randomBytes } from 'node:crypto';
import { query } from '../db.js';
import { uuid } from '../schemas.js';
import { initializePayment, verifyPayment, isValidSignature } from '../paystack.js';
import { findOrder } from './orders.js';

export const paymentsRouter = Router();

// Mark an order paid, but only if Paystack's amount and currency match.
// "WHERE payment_status = 'unpaid'" makes it safe to run twice.
async function markPaid(reference, data) {
  const { rows } = await query('SELECT id, total FROM orders WHERE paystack_reference = $1', [reference]);
  const order = rows[0];
  if (!order) return false;
  if (data.status !== 'success' || data.currency !== 'NGN' || data.amount !== order.total * 100) {
    console.warn(`payment ${reference} does not match order ${order.id}`);
    return false;
  }
  await query(
    `UPDATE orders SET payment_status = 'paid', paid_at = now()
     WHERE id = $1 AND payment_status = 'unpaid'`,
    [order.id],
  );
  return true;
}

// POST /api/orders/:id/pay → { url } to send the customer to Paystack
paymentsRouter.post('/orders/:id/pay', async (req, res) => {
  if (!uuid.safeParse(req.params.id).success) return res.status(404).json({ error: 'Order not found' });
  const order = await findOrder(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.paymentMethod !== 'paystack') return res.status(400).json({ error: 'This order is paid in cash' });
  if (order.paymentStatus === 'paid') return res.status(409).json({ error: 'This order is already paid' });

  // A new reference for every attempt; Paystack refuses to reuse one.
  const reference = `bukka_${randomBytes(9).toString('hex')}`;
  await query('UPDATE orders SET paystack_reference = $1 WHERE id = $2', [reference, order.id]);
  const data = await initializePayment({
    email: order.email,
    amountNaira: order.total,
    reference,
    callbackUrl: `${process.env.APP_URL}/orders/${order.id}`,
    orderId: order.id,
  });
  res.json({ url: data.authorization_url });
});

// POST /api/orders/:id/verify-payment — called when the customer comes back
paymentsRouter.post('/orders/:id/verify-payment', async (req, res) => {
  if (!uuid.safeParse(req.params.id).success) return res.status(404).json({ error: 'Order not found' });
  const { rows } = await query('SELECT paystack_reference FROM orders WHERE id = $1', [req.params.id]);
  if (!rows[0]?.paystack_reference) return res.status(404).json({ error: 'No payment for this order' });
  const data = await verifyPayment(rows[0].paystack_reference);
  await markPaid(rows[0].paystack_reference, data);
  res.json(await findOrder(req.params.id));
});

// The webhook needs the body exactly as Paystack sent it (raw bytes) to
// check the signature, so it gets express.raw instead of express.json.
export const paystackWebhook = [
  express.raw({ type: 'application/json', limit: '100kb' }),
  async (req, res) => {
    if (!isValidSignature(req.body, req.get('x-paystack-signature'))) {
      return res.status(401).json({ error: 'Bad signature' });
    }
    const event = JSON.parse(req.body.toString('utf8'));
    if (event.event === 'charge.success') {
      await markPaid(event.data.reference, event.data);
    }
    res.sendStatus(200); // answer quickly, or Paystack retries
  },
];
