import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { requireOwner } from '../auth.js';
import { fieldErrors, uuid } from '../schemas.js';
import { findOrder } from './orders.js';

export const adminRouter = Router();

// Every route below needs a logged-in owner.
adminRouter.use(requireOwner);

// GET /api/admin/orders?status=new
adminRouter.get('/orders', async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : null;
  const { rows } = await query(
    `SELECT o.id, c.name, c.phone, o.fulfilment, o.address, o.note, o.status,
            o.total, o.created_at AS "createdAt",
            o.payment_method AS "paymentMethod", o.payment_status AS "paymentStatus",
            json_agg(json_build_object('name', i.dish_name, 'quantity', i.quantity)
                     ORDER BY i.dish_name) AS lines
     FROM orders o
     JOIN customers c ON c.id = o.customer_id
     JOIN order_items i ON i.order_id = o.id
     WHERE $1::text IS NULL OR o.status = $1
     GROUP BY o.id, c.id
     ORDER BY o.created_at DESC
     LIMIT 100`,
    [status],
  );
  res.json(rows);
});

// Which status can follow which. Anything else is refused.
const NEXT = {
  new: ['cooking', 'cancelled'],
  cooking: ['ready', 'cancelled'],
  ready: ['delivered'],
  delivered: [],
  cancelled: [],
};

// PATCH /api/admin/orders/:id  { status: "cooking" }
adminRouter.patch('/orders/:id', async (req, res) => {
  if (!uuid.safeParse(req.params.id).success) return res.status(404).json({ error: 'Order not found' });
  const status = req.body?.status;
  const { rows } = await query('SELECT status FROM orders WHERE id = $1', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Order not found' });
  if (!NEXT[rows[0].status].includes(status)) {
    return res.status(409).json({ error: `Can't go from ${rows[0].status} to ${status}` });
  }
  await query('UPDATE orders SET status = $1 WHERE id = $2', [status, req.params.id]);
  res.json(await findOrder(req.params.id));
});

const dishSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9-]{2,40}$/, 'Use lower-case letters, numbers and dashes'),
  name: z.string().trim().min(2).max(80),
  category: z.enum(['mains', 'sides', 'drinks']),
  price: z.number().int('Price must be whole naira').min(50, 'Price must be at least ₦50').max(1_000_000, 'Price is too high'),
  description: z.string().trim().max(200).default(''),
  available: z.boolean().default(true),
});

// POST /api/admin/menu  — add a dish
adminRouter.post('/menu', async (req, res) => {
  const parsed = dishSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid dish', fields: fieldErrors(parsed.error) });
  const d = parsed.data;
  const { rows } = await query(
    `INSERT INTO dishes (id, name, category, price, description, available)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (id) DO NOTHING
     RETURNING id, name, category, price, description, image, available`,
    [d.id, d.name, d.category, d.price, d.description, d.available],
  );
  if (rows.length === 0) return res.status(409).json({ error: 'A dish with that id already exists' });
  res.status(201).json(rows[0]);
});

// PATCH /api/admin/menu/:id  { price?, available? }
const dishUpdate = dishSchema.pick({ name: true, price: true, description: true, available: true }).partial();

adminRouter.patch('/menu/:id', async (req, res) => {
  const parsed = dishUpdate.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid change', fields: fieldErrors(parsed.error) });
  const c = parsed.data;
  // COALESCE keeps the old value when a field wasn't sent.
  const { rows } = await query(
    `UPDATE dishes SET
       name = COALESCE($2, name),
       price = COALESCE($3, price),
       description = COALESCE($4, description),
       available = COALESCE($5, available)
     WHERE id = $1
     RETURNING id, name, category, price, description, image, available`,
    [req.params.id, c.name ?? null, c.price ?? null, c.description ?? null, c.available ?? null],
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Dish not found' });
  res.json(rows[0]);
});
