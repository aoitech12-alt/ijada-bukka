import { Router } from 'express';
import { query } from '../db.js';

export const menuRouter = Router();

// An uploaded photo wins over the built-in picture. "?v=…" changes when the
// photo changes, so browsers don't keep showing an old cached one.
const SELECT = `
  SELECT d.id, d.name, d.category, d.price, d.description, d.available,
         CASE WHEN i.dish_id IS NOT NULL
              THEN '/api/menu/' || d.id || '/image?v=' || floor(extract(epoch FROM i.updated_at))::bigint
              ELSE d.image END AS image
  FROM dishes d LEFT JOIN dish_images i ON i.dish_id = d.id`;

menuRouter.get('/', async (req, res) => {
  const { rows } = await query(`${SELECT} ORDER BY d.category, d.price, d.name`);
  res.json(rows);
});

menuRouter.get('/:id', async (req, res) => {
  // $1 is a placeholder. pg sends the value separately from the SQL, so
  // nothing a user types can change the query (no SQL injection).
  const { rows } = await query(`${SELECT} WHERE d.id = $1`, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Dish not found' });
  res.json(rows[0]);
});
