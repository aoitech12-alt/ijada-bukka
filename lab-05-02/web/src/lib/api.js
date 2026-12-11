// Every call to the Bukka API goes through request(), so errors are handled
// the same way everywhere.

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error ?? `Request failed (${status})`);
    this.status = status;
    this.fields = body?.fields ?? {}; // { phone: 'Phone must be…' } from Zod
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    signal,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin', // send the login cookie
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data);
  return data;
}

// Customers
export const fetchMenu = ({ signal } = {}) => request('/menu', { signal });
export const placeOrder = (order) => request('/orders', { method: 'POST', body: order });
export const fetchOrder = (id) => request(`/orders/${id}`);

// Owners
export const fetchMe = () => request('/auth/me');
export const login = (email, password) => request('/auth/login', { method: 'POST', body: { email, password } });
export const logout = () => request('/auth/logout', { method: 'POST' });
export const fetchOwnerOrders = (status) =>
  request(`/admin/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`);
export const setOrderStatus = (id, status) =>
  request(`/admin/orders/${id}`, { method: 'PATCH', body: { status } });
export const updateDish = (id, changes) =>
  request(`/admin/menu/${id}`, { method: 'PATCH', body: changes });
