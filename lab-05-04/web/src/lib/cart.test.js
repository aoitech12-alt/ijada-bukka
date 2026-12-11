import { describe, expect, test } from 'vitest';
import { addItem, setQuantity, subtotal, deliveryFee, orderTotal, formatNaira } from './cart.js';

const jollof = { id: 'jollof', name: 'Jollof rice and chicken', price: 3500 };
const zobo = { id: 'zobo', name: 'Zobo', price: 600 };

describe('cart maths', () => {
  test('adding the same dish twice increases its quantity', () => {
    const cart = addItem(addItem(addItem([], jollof), jollof), zobo);
    expect(cart).toHaveLength(2);
    expect(cart[0].quantity).toBe(2);
    expect(subtotal(cart)).toBe(7600);
  });

  test('delivery is ₦1,000 and free from ₦15,000', () => {
    const small = addItem([], jollof);
    const big = setQuantity(small, 'jollof', 5);
    expect(deliveryFee(small, 'delivery')).toBe(1000);
    expect(deliveryFee(big, 'delivery')).toBe(0);
    expect(orderTotal(small, 'pickup')).toBe(3500);
  });

  test('quantity is capped at 20 and 0 removes the line', () => {
    const cart = addItem([], jollof);
    expect(setQuantity(cart, 'jollof', 99)[0].quantity).toBe(20);
    expect(setQuantity(cart, 'jollof', 0)).toEqual([]);
  });

  test('formats naira', () => {
    expect(formatNaira(17500)).toBe('₦17,500');
  });
});
