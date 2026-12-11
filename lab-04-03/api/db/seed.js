// Loads db/seed.sql. Run: npm run db:seed  (it empties the tables first!)
import { readFile } from 'node:fs/promises';
import { pool } from '../src/db.js';

const sql = await readFile(new URL('./seed.sql', import.meta.url), 'utf8');
await pool.query(sql);
console.log('seeded');
await pool.end();
