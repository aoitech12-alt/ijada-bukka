import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import {
  SESSION_COOKIE, cookieOptions, hashPassword, checkPassword,
  createSession, deleteSession, ownerForToken,
} from '../auth.js';
import { fieldErrors } from '../schemas.js';

export const authRouter = Router();

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: z.string().min(10, 'Use at least 10 characters').max(72),
  code: z.string(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase(),
  password: z.string().max(72),
});

// A real hash of a random password: used so that "no such email" takes as
// long as "wrong password", and the timing doesn't reveal which emails exist.
const DUMMY_HASH = '$2b$12$dMIiuApEPZm622PkI3vf0.21JdUHRCA0VqIFyyyk19JxGD7uIAFgi';

authRouter.post('/signup', async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid sign-up', fields: fieldErrors(parsed.error) });
  const { name, email, password, code } = parsed.data;

  if (!process.env.OWNER_SIGNUP_CODE || code !== process.env.OWNER_SIGNUP_CODE) {
    return res.status(403).json({ error: 'That sign-up code is not right' });
  }
  const hash = await hashPassword(password);
  const { rows } = await query(
    `INSERT INTO owners (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT ((lower(email))) DO NOTHING
     RETURNING id, name, email`,
    [name, email, hash],
  );
  if (rows.length === 0) return res.status(409).json({ error: 'There is already an account with that email' });

  const token = await createSession(rows[0].id);
  res.cookie(SESSION_COOKIE, token, cookieOptions).status(201).json(rows[0]);
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Enter your email and password' });
  const { email, password } = parsed.data;

  const { rows } = await query(
    'SELECT id, name, email, password_hash FROM owners WHERE lower(email) = $1',
    [email],
  );
  const owner = rows[0];
  const ok = await checkPassword(password, owner?.password_hash ?? DUMMY_HASH);
  // Same message either way: don't tell an attacker which part was wrong.
  if (!owner || !ok) return res.status(401).json({ error: 'Email or password is not right' });

  const token = await createSession(owner.id);
  res.cookie(SESSION_COOKIE, token, cookieOptions).json({ id: owner.id, name: owner.name, email: owner.email });
});

authRouter.post('/logout', async (req, res) => {
  await deleteSession(req.cookies[SESSION_COOKIE]);
  res.clearCookie(SESSION_COOKIE, { ...cookieOptions, maxAge: undefined }).status(204).end();
});

// Who am I? The front end calls this when it loads.
authRouter.get('/me', async (req, res) => {
  const owner = await ownerForToken(req.cookies[SESSION_COOKIE]);
  if (!owner) return res.status(401).json({ error: 'Not logged in' });
  res.json(owner);
});
