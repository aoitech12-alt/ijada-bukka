// Cart maths for Bukka. Every function here is "pure": it only uses its
// inputs and returns a new value; it never changes the cart it was given.
// A cart is an array of lines: [{ id, name, price, quantity }, ...]

export const DELIVERY_FEE = 1000;      // naira, Yaba and Surulere
export const FREE_DELIVERY_FROM = 15000; // orders this big get free delivery
export const MAX_QUANTITY = 20;

/** 3500 → "₦3,500" */
export function formatNaira(amount) {
  return '₦' + amount.toLocaleString('en-NG');
}

/** Price × quantity for one line. */
export function lineTotal(line) {
  return line.price * line.quantity;
}

/** Sum of every line. */
export function subtotal(cart) {
  return cart.reduce((sum, line) => sum + lineTotal(line), 0);
}

/** Total number of plates, drinks, etc. in the cart. */
export function itemCount(cart) {
  return cart.reduce((count, line) => count + line.quantity, 0);
}

/** Delivery costs ₦1,000, free from ₦15,000; pickup is always free. */
export function deliveryFee(cart, fulfilment) {
  if (fulfilment !== 'delivery') return 0;
  if (subtotal(cart) >= FREE_DELIVERY_FROM) return 0;
  return DELIVERY_FEE;
}

export function orderTotal(cart, fulfilment) {
  return subtotal(cart) + deliveryFee(cart, fulfilment);
}

/** Add one of `dish`. If it's already in the cart, increase its quantity. */
export function addItem(cart, dish) {
  const existing = cart.find((line) => line.id === dish.id);
  if (existing) {
    return setQuantity(cart, dish.id, existing.quantity + 1);
  }
  return [...cart, { id: dish.id, name: dish.name, price: dish.price, quantity: 1 }];
}

/** Set a line's quantity. 0 or less removes it; it never goes above 20. */
export function setQuantity(cart, id, quantity) {
  if (quantity <= 0) return removeItem(cart, id);
  const safe = Math.min(quantity, MAX_QUANTITY);
  return cart.map((line) => (line.id === id ? { ...line, quantity: safe } : line));
}

export function removeItem(cart, id) {
  return cart.filter((line) => line.id !== id);
}
