import { Router } from 'express';
import { menu } from '../data.js';

export const menuRouter = Router();

// GET /api/menu → every dish
menuRouter.get('/', (req, res) => {
  res.json(menu);
});

// GET /api/menu/jollof → one dish, or 404 if there's no such id
menuRouter.get('/:id', (req, res) => {
  const dish = menu.find((d) => d.id === req.params.id);
  if (!dish) return res.status(404).json({ error: 'Dish not found' });
  res.json(dish);
});
