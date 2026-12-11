// A pretend API. The menu comes from public/menu.json; orders are kept in
// localStorage with a short delay, like a slow network. In Module 5 these
// same three functions will call the real Express API, and no page changes.

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const ORDERS_KEY = 'bukka-orders';

export async function fetchMenu({ signal } = {}) {
  const response = await fetch('/menu.json', { signal });
  if (!response.ok) throw new Error(`Menu request failed: ${response.status}`);
  return response.json();
}

function readOrders() {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) ?? [];
  } catch {
    return [];
  }
}

export async function placeOrder(order) {
  await wait(600);
  const saved = {
    ...order,
    id: 'BK-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(ORDERS_KEY, JSON.stringify([...readOrders(), saved]));
  return saved;
}

export async function fetchOrder(id) {
  await wait(300);
  const order = readOrders().find((o) => o.id === id);
  if (!order) throw new Error('Order not found');
  return order;
}
