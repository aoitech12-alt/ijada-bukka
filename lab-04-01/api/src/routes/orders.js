import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { menu, orders } from '../data.js';
import { priceOrder } from '../pricing.js';

export const ordersRouter = Router();

const PHONE = /^0[789][01]\d{8}$/;

// Check the request body by hand. Lab 4.3 replaces this with Zod.
function validate(body) {
  const errors = [];
  if (typeof body?.name !== 'string' || body.name.trim().length < 2) errors.push('name is required');
  if (typeof body?.phone !== 'string' || !PHONE.test(body.phone)) errors.push('phone must be 11 digits, like 08031234567');
  if (!['pickup', 'delivery'].includes(body?.fulfilment)) errors.push('fulfilment must be "pickup" or "delivery"');
  if (body?.fulfilment === 'delivery' && (typeof body.address !== 'string' || body.address.trim().length < 10)) {
    errors.push('address is required for delivery');
  }
  if (!Array.isArray(body?.items) || body.items.length === 0) errors.push('items must be a non-empty list');
  return errors;
}

// POST /api/orders  { name, phone, fulfilment, address?, note?, items: [{ id, quantity }] }
ordersRouter.post('/', (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ error: 'Invalid order', details: errors });

  // Look up each dish on the server: the browser only sends ids and quantities.
  const lines = [];
  for (const item of req.body.items) {
    const dish = menu.find((d) => d.id === item.id);
    const quantity = Number(item.quantity);
    if (!dish || !dish.available) {
      return res.status(400).json({ error: `${item.id} is not available` });
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({ error: `Quantity for ${dish.name} must be 1 to 20` });
    }
    lines.push({ id: dish.id, name: dish.name, price: dish.price, quantity });
  }

  const order = {
    id: randomUUID(),
    name: req.body.name.trim(),
    phone: req.body.phone,
    fulfilment: req.body.fulfilment,
    address: req.body.fulfilment === 'delivery' ? req.body.address.trim() : null,
    note: typeof req.body.note === 'string' ? req.body.note.slice(0, 300) : '',
    lines,
    ...priceOrder(lines, req.body.fulfilment),
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  // 201 Created, and where to find the new order.
  res.status(201).location(`/api/orders/${order.id}`).json(order);
});

// GET /api/orders/:id
ordersRouter.get('/:id', (req, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});
