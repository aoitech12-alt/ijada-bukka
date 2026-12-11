-- Sample data for development. Safe to run again: it empties the tables first.
-- psql "$DATABASE_URL" -f db/seed.sql

TRUNCATE order_items, orders, customers, dishes RESTART IDENTITY CASCADE;

INSERT INTO dishes (id, name, category, price, description, image, available) VALUES
  ('jollof',      'Jollof rice and chicken',  'mains',  3500, 'Smoky party jollof with a quarter chicken.', '/images/jollof.svg',      true),
  ('amala',       'Amala, ewedu and gbegiri', 'mains',  4000, 'With assorted meat. Served hot.',            '/images/amala.svg',       true),
  ('pounded-yam', 'Pounded yam and egusi',    'mains',  4500, 'Egusi with spinach, beef and stockfish.',    '/images/pounded-yam.svg', true),
  ('ofada',       'Ofada rice and ayamase',   'mains',  4000, 'Local rice with spicy green pepper sauce.',  '/images/ofada.svg',       false),
  ('dodo',        'Dodo (fried plantain)',    'sides',   700, '', NULL, true),
  ('moi-moi',     'Moi moi',                  'sides',   800, '', NULL, true),
  ('puff-puff',   'Puff-puff (6 pieces)',     'sides',   500, '', NULL, true),
  ('zobo',        'Zobo',                     'drinks',  600, '', NULL, true),
  ('chapman',     'Chapman',                  'drinks', 1500, '', NULL, true);

INSERT INTO customers (name, phone) VALUES
  ('Ada Okafor',   '08031234567'),
  ('Tunde Bakare', '08123456789'),
  ('Aisha Bello',  '07012345678');

-- Fixed ids so the practice queries can refer to them.
INSERT INTO orders (id, customer_id, fulfilment, address, status, subtotal, delivery_fee, total, created_at) VALUES
  ('00000000-0000-4000-8000-000000000001', 1, 'delivery', '3 Commercial Avenue, Yaba', 'delivered', 8200, 1000, 9200,  '2026-12-08 12:10+01'),
  ('00000000-0000-4000-8000-000000000002', 2, 'pickup',   NULL,                        'delivered', 5300,    0, 5300,  '2026-12-08 13:45+01'),
  ('00000000-0000-4000-8000-000000000003', 1, 'pickup',   NULL,                        'ready',     4000,    0, 4000,  '2026-12-09 19:02+01'),
  ('00000000-0000-4000-8000-000000000004', 3, 'delivery', '22 Bode Thomas, Surulere',  'cooking',  17500,    0, 17500, '2026-12-10 12:30+01');

INSERT INTO order_items (order_id, dish_id, dish_name, unit_price, quantity) VALUES
  ('00000000-0000-4000-8000-000000000001', 'jollof',      'Jollof rice and chicken',  3500, 2),
  ('00000000-0000-4000-8000-000000000001', 'zobo',        'Zobo',                      600, 2),
  ('00000000-0000-4000-8000-000000000002', 'pounded-yam', 'Pounded yam and egusi',    4500, 1),
  ('00000000-0000-4000-8000-000000000002', 'moi-moi',     'Moi moi',                   800, 1),
  ('00000000-0000-4000-8000-000000000003', 'amala',       'Amala, ewedu and gbegiri', 4000, 1),
  ('00000000-0000-4000-8000-000000000004', 'jollof',      'Jollof rice and chicken',  3500, 5);
