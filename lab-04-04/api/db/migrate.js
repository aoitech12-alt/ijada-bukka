// Applies every file in db/migrations that hasn't run yet, in name order,
// and records it in schema_migrations. Run: npm run db:migrate
import { readdir, readFile } from 'node:fs/promises';
import { pool } from '../src/db.js';

const dir = new URL('./migrations/', import.meta.url);

await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
)`);
const { rows } = await pool.query('SELECT name FROM schema_migrations');
const done = new Set(rows.map((r) => r.name));

const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
for (const file of files) {
  if (done.has(file)) continue;
  const sql = await readFile(new URL(file, dir), 'utf8');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
    await client.query('COMMIT');
    console.log(`applied ${file}`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(`failed ${file}: ${error.message}`);
    process.exitCode = 1;
    break;
  } finally {
    client.release();
  }
}
console.log('migrations up to date');
await pool.end();
