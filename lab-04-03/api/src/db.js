import pg from 'pg';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
}

// A pool keeps a few connections open and lends them out, instead of
// connecting to Postgres again for every request.
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
});

// Shortcut for one-off queries: await query('SELECT … WHERE id = $1', [id])
export function query(text, params) {
  return pool.query(text, params);
}

// Run several queries as one transaction: either they all succeed, or none
// of them happen. `work` gets a client to run its queries on.
export async function transaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release(); // always give the connection back to the pool
  }
}
