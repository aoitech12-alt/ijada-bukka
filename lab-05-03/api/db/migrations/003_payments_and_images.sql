-- Online payment with Paystack, and dish photos.

ALTER TABLE orders
  ADD COLUMN payment_method text NOT NULL DEFAULT 'cash'
    CHECK (payment_method IN ('cash', 'paystack')),
  ADD COLUMN email text,                                   -- Paystack needs one
  ADD COLUMN payment_status text NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid', 'paid')),
  ADD COLUMN paystack_reference text UNIQUE,              -- the latest payment attempt
  ADD COLUMN paid_at timestamptz,
  ADD CONSTRAINT paystack_needs_email CHECK (payment_method = 'cash' OR email IS NOT NULL);

-- Photos live in the database: small, backed up with everything else, and
-- not lost when a free host wipes its disk on every deploy.
CREATE TABLE dish_images (
  dish_id    text PRIMARY KEY REFERENCES dishes (id) ON DELETE CASCADE,
  mime       text NOT NULL CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp')),
  data       bytea NOT NULL CHECK (octet_length(data) <= 1048576),   -- 1 MB
  updated_at timestamptz NOT NULL DEFAULT now()
);
