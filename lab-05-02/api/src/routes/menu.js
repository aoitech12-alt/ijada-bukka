import { Router } from 'express';
import { query } from '../db.js';

export const menuRouter = Router();

const COLUMNS = 'id, name, category, price, description, image, available';

menuRouter.get('/', async (req, res) => {
  const { rows } = await query(`SELECT ${COLUMNS} FROM dishes ORDER BY category, price, name`);
  res.json(rows);
});

menuRouter.get('/:id', async (req, res) => {
  // $1 is a placeholder. pg sends the value separately from the SQL, so
  // nothing a user types can change the query (no SQL injection).
  const { rows } = await query(`SELECT ${COLUMNS} FROM dishes WHERE id = $1`, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Dish not found' });
  res.json(rows[0]);
});
