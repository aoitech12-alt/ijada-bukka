import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { query } from './db.js';

export const SESSION_COOKIE = 'bukka_session';
const SESSION_DAYS = 7;

export const cookieOptions = {
  httpOnly: true,                                   // JavaScript in the page can't read it
  sameSite: 'lax',                                  // not sent on most cross-site requests
  secure: process.env.NODE_ENV === 'production',    // HTTPS only once deployed
  maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  path: '/',
};

export function hashPassword(password) {
  return bcrypt.hash(password, 12); // 12 rounds: slow on purpose, to resist guessing
}

export function checkPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

// A long random token goes to the browser; only its hash goes in the database.
export async function createSession(ownerId) {
  const token = randomBytes(32).toString('base64url');
  await query(
    `INSERT INTO sessions (token_hash, owner_id, expires_at)
     VALUES ($1, $2, now() + make_interval(days => $3))`,
    [sha256(token), ownerId, SESSION_DAYS],
  );
  return token;
}

export async function deleteSession(token) {
  if (token) await query('DELETE FROM sessions WHERE token_hash = $1', [sha256(token)]);
}

export async function ownerForToken(token) {
  if (!token) return null;
  const { rows } = await query(
    `SELECT o.id, o.name, o.email
     FROM sessions s JOIN owners o ON o.id = s.owner_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [sha256(token)],
  );
  return rows[0] ?? null;
}

// Middleware: lets the request through only if an owner is logged in.
export async function requireOwner(req, res, next) {
  const owner = await ownerForToken(req.cookies[SESSION_COOKIE]);
  if (!owner) return res.status(401).json({ error: 'Please log in' });
  req.owner = owner;
  next();
}
