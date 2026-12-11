// Talks to Paystack's API. Docs: https://paystack.com/docs/api/
import { createHmac, timingSafeEqual } from 'node:crypto';

const BASE = 'https://api.paystack.co';

function secretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error('PAYSTACK_SECRET_KEY is not set');
  return key;
}

async function call(path, options = {}) {
  const response = await fetch(BASE + path, {
    ...options,
    headers: { Authorization: `Bearer ${secretKey()}`, 'Content-Type': 'application/json' },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.status !== true) {
    throw new Error(`Paystack ${path} failed: ${body.message ?? response.status}`);
  }
  return body.data;
}

// Start a payment. Paystack counts in kobo: ₦9,200 → 920000.
export function initializePayment({ email, amountNaira, reference, callbackUrl, orderId }) {
  return call('/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify({
      email,
      amount: amountNaira * 100,
      currency: 'NGN',
      reference,
      callback_url: callbackUrl,
      metadata: { order_id: orderId },
    }),
  });
}

// Ask Paystack what really happened. Never trust "?paid=yes" in a URL.
export function verifyPayment(reference) {
  return call(`/transaction/verify/${encodeURIComponent(reference)}`);
}

// Paystack signs each webhook with HMAC-SHA512 of the raw body, using your
// secret key. If the signature doesn't match, someone else sent it.
export function isValidSignature(rawBody, signature) {
  if (typeof signature !== 'string') return false;
  const expected = createHmac('sha512', secretKey()).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
