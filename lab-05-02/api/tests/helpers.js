import { readFile } from 'node:fs/promises';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/db.js';

const seed = await readFile(new URL('../db/seed.sql', import.meta.url), 'utf8');

// Put the database back to the known sample data before each test.
export async function resetDb() {
  await pool.query('TRUNCATE sessions, owners RESTART IDENTITY CASCADE');
  await pool.query(seed);
}

export const api = () => request(app);

// Signs up an owner and returns an agent that keeps the login cookie.
export async function loggedInOwner() {
  const agent = request.agent(app);
  await agent.post('/api/auth/signup').send({
    name: 'Titi Adebayo',
    email: 'titi@example.com',
    password: 'jollof-and-dodo-2026',
    code: process.env.OWNER_SIGNUP_CODE,
  }).expect(201);
  return agent;
}

export { pool };
