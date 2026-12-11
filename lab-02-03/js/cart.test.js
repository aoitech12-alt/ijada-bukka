// Run with:  npm test   (or: node --test)
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const menu = JSON.parse(readFileSync(new URL('../data/menu.json', import.meta.url)));
import {
  formatNaira, subtotal, itemCount, deliveryFee, orderTotal,
  addItem, setQuantity, removeItem,
} from './cart.js';

const jollof = menu.find((d) => d.id === 'jollof');
const zobo = menu.find((d) => d.id === 'zobo');

test('formats naira with a comma', () => {
  assert.equal(formatNaira(3500), '₦3,500');
  assert.equal(formatNaira(15000), '₦15,000');
  assert.equal(formatNaira(0), '₦0');
});

test('adding the same dish twice increases the quantity', () => {
  let cart = [];
  cart = addItem(cart, jollof);
  cart = addItem(cart, jollof);
  cart = addItem(cart, zobo);
  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 2);
  assert.equal(itemCount(cart), 3);
  assert.equal(subtotal(cart), 3500 * 2 + 600);
});

test('addItem does not change the original cart', () => {
  const before = [];
  const after = addItem(before, jollof);
  assert.equal(before.length, 0);
  assert.equal(after.length, 1);
});

test('quantity 0 removes the line, and the maximum is 20', () => {
  let cart = addItem([], jollof);
  assert.equal(setQuantity(cart, 'jollof', 50)[0].quantity, 20);
  assert.deepEqual(setQuantity(cart, 'jollof', 0), []);
  assert.deepEqual(removeItem(cart, 'jollof'), []);
});

test('delivery is ₦1,000, free from ₦15,000, and pickup is free', () => {
  const small = addItem([], jollof);                      // ₦3,500
  const big = setQuantity(small, 'jollof', 5);           // ₦17,500
  assert.equal(deliveryFee(small, 'delivery'), 1000);
  assert.equal(deliveryFee(small, 'pickup'), 0);
  assert.equal(deliveryFee(big, 'delivery'), 0);
  assert.equal(orderTotal(small, 'delivery'), 4500);
});
