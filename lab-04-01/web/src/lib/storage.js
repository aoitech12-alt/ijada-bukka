// Keep the cart in the browser's localStorage so it survives a page reload.
const KEY = 'bukka-cart';

export function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // bad or missing data: start with an empty cart
  }
}

export function saveCart(cart) {
  localStorage.setItem(KEY, JSON.stringify(cart));
}

export function clearCart() {
  localStorage.removeItem(KEY);
}
