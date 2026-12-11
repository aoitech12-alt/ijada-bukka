import { expect, test } from 'vitest';
import { validateCheckout } from './validation.js';

const good = { name: 'Ada Okafor', phone: '08031234567', fulfilment: 'pickup', address: '', note: '', payment: 'cash', email: '' };
const cart = [{ id: 'jollof', name: 'Jollof', price: 3500, quantity: 1 }];

test('a complete pickup order has no errors', () => {
  expect(validateCheckout(good, cart)).toEqual({});
});

test.each([
  ['0803123456', 'too short'],
  ['08031234567x', 'has a letter'],
  ['06031234567', 'wrong network prefix'],
])('rejects phone %s (%s)', (phone) => {
  expect(validateCheckout({ ...good, phone }, cart)).toHaveProperty('phone');
});

test('delivery needs an address', () => {
  expect(validateCheckout({ ...good, fulfilment: 'delivery' }, cart)).toHaveProperty('address');
});

test('an empty cart is an error', () => {
  expect(validateCheckout(good, [])).toHaveProperty('cart');
});

test('paying online needs an email', () => {
  const online = { ...good, payment: 'paystack', email: '' };
  expect(validateCheckout(online, cart)).toHaveProperty('email');
  expect(validateCheckout({ ...online, email: 'ada@example.com' }, cart)).toEqual({});
});
