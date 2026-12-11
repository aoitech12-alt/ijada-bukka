-- Bukka's database, version 1.
-- Run it once:  psql "$DATABASE_URL" -f db/migrations/001_create_tables.sql

-- Dishes on the menu. The id is a short readable name ("a slug").
CREATE TABLE dishes (
  id          text PRIMARY KEY,
  name        text NOT NULL,
  category    text NOT NULL CHECK (category IN ('mains', 'sides', 'drinks')),
  price       integer NOT NULL CHECK (price > 0),          -- whole naira
  description text NOT NULL DEFAULT '',
  image       text,                                        -- may be empty (NULL)
  available   boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- One row per customer, found by phone number.
CREATE TABLE customers (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       text NOT NULL,
  phone      text NOT NULL UNIQUE CHECK (phone ~ '^0[789][01][0-9]{8}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE orders (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id  integer NOT NULL REFERENCES customers (id),
  fulfilment   text NOT NULL CHECK (fulfilment IN ('pickup', 'delivery')),
  address      text,
  note         text NOT NULL DEFAULT '',
  status       text NOT NULL DEFAULT 'new'
               CHECK (status IN ('new', 'cooking', 'ready', 'delivered', 'cancelled')),
  subtotal     integer NOT NULL CHECK (subtotal >= 0),
  delivery_fee integer NOT NULL CHECK (delivery_fee >= 0),
  total        integer NOT NULL CHECK (total = subtotal + delivery_fee),
  created_at   timestamptz NOT NULL DEFAULT now(),
  -- A delivery must have an address.
  CHECK (fulfilment = 'pickup' OR address IS NOT NULL)
);

-- The dishes in each order. We copy the name and price at the moment of
-- ordering, so changing the menu later doesn't change old orders.
CREATE TABLE order_items (
  order_id   uuid NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  dish_id    text NOT NULL REFERENCES dishes (id),
  dish_name  text NOT NULL,
  unit_price integer NOT NULL CHECK (unit_price > 0),
  quantity   integer NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  PRIMARY KEY (order_id, dish_id)
);

-- Speeds up "this customer's orders" and "newest orders first".
CREATE INDEX orders_customer_idx ON orders (customer_id);
CREATE INDEX orders_created_idx ON orders (created_at DESC);
