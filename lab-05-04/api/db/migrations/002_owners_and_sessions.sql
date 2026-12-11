-- Owners can log in to manage the menu and orders.
CREATE TABLE owners (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          text NOT NULL,
  email         text NOT NULL,
  password_hash text NOT NULL,            -- bcrypt hash, never the password itself
  created_at    timestamptz NOT NULL DEFAULT now()
);
-- One account per email, whatever the capital letters.
CREATE UNIQUE INDEX owners_email_idx ON owners (lower(email));

-- A session = "this browser is logged in as this owner until this time".
-- We store a hash of the token, so a stolen copy of the database can't be
-- used to log in.
CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  owner_id   integer NOT NULL REFERENCES owners (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_owner_idx ON sessions (owner_id);
