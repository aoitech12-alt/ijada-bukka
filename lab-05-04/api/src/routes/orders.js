import { Router } from 'express';
import { query, transaction } from '../db.js';
import { priceOrder } from '../pricing.js';
import { orderSchema, fieldErrors, uuid } from '../schemas.js';

export const ordersRouter = Router();

// POST /api/orders  { name, phone, fulfilment, address?, note?, items: [{ id, quantity }] }
ordersRouter.post('/', async (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid order', fields: fieldErrors(parsed.error) });
  }
  const input = parsed.data;

  // Merge repeated ids ({jollof,1},{jollof,2} → jollof ×3).
  const wanted = new Map();
  for (const item of input.items) wanted.set(item.id, (wanted.get(item.id) ?? 0) + item.quantity);

  // Prices come from the database, never from the browser.
  const { rows: dishes } = await query(
    'SELECT id, name, price, available FROM dishes WHERE id = ANY($1)',
    [[...wanted.keys()]],
  );
  const lines = [];
  for (const [id, quantity] of wanted) {
    const dish = dishes.find((d) => d.id === id);
    if (!dish || !dish.available) return res.status(400).json({ error: `${id} is not available` });
    if (quantity > 20) return res.status(400).json({ error: `At most 20 of ${dish.name}` });
    lines.push({ id, name: dish.name, price: dish.price, quantity });
  }
  const { subtotal, delivery, total } = priceOrder(lines, input.fulfilment);

  // The customer, the order and its items are saved together, or not at all.
  const orderId = await transaction(async (db) => {
    const customer = await db.query(
      `INSERT INTO customers (name, phone) VALUES ($1, $2)
       ON CONFLICT (phone) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [input.name, input.phone],
    );
    const order = await db.query(
      `INSERT INTO orders (customer_id, fulfilment, address, note, subtotal, delivery_fee, total,
                           payment_method, email)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [customer.rows[0].id, input.fulfilment,
       input.fulfilment === 'delivery' ? input.address : null,
       input.note, subtotal, delivery, total,
       input.payment, input.payment === 'paystack' ? input.email : null],
    );
    for (const line of lines) {
      await db.query(
        `INSERT INTO order_items (order_id, dish_id, dish_name, unit_price, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.rows[0].id, line.id, line.name, line.price, line.quantity],
      );
    }
    return order.rows[0].id;
  });

  res.status(201).location(`/api/orders/${orderId}`).json(await findOrder(orderId));
});

// GET /api/orders/:id
ordersRouter.get('/:id', async (req, res) => {
  // A badly formed id would make Postgres throw an error; answer 404 instead.
  if (!uuid.safeParse(req.params.id).success) return res.status(404).json({ error: 'Order not found' });
  const order = await findOrder(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

// One order with its customer and items, shaped for the front end.
export async function findOrder(id) {
  const { rows } = await query(
    `SELECT o.id, c.name, c.phone, o.fulfilment, o.address, o.note, o.status,
            o.subtotal, o.delivery_fee AS delivery, o.total, o.created_at AS "createdAt",
            o.payment_method AS "paymentMethod", o.payment_status AS "paymentStatus", o.email,
            json_agg(json_build_object(
              'id', i.dish_id, 'name', i.dish_name, 'price', i.unit_price, 'quantity', i.quantity
            ) ORDER BY i.dish_name) AS lines
     FROM orders o
     JOIN customers c ON c.id = o.customer_id
     JOIN order_items i ON i.order_id = o.id
     WHERE o.id = $1
     GROUP BY o.id, c.id`,
    [id],
  );
  return rows[0] ?? null;
}
