import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';

// Sensible security headers on every response (no sniffing of content
// types, no framing by other sites, HTTPS-only once deployed, …).
export const securityHeaders = helmet();

// Slow down password guessing: 10 login attempts per 15 minutes per address.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});

// A second limit per email: someone guessing one owner's password from many
// addresses (or from behind a shared address) still gets only 20 tries an hour.
export const loginPerEmailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  keyGenerator: (req) => `email:${String(req.body?.email ?? '').trim().toLowerCase()}`,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many login attempts for this account. Try again in an hour.' },
});

// Stop one address flooding the kitchen with orders.
export const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many orders from your network. Please call us.' },
});

// Browsers send an Origin header with POST/PATCH/DELETE. If it's another
// website, refuse: that page is trying to use our owner's login cookie
// (cross-site request forgery). Tools like curl send no Origin and pass.
export function sameOriginOnly(req, res, next) {
  const origin = req.get('origin');
  if (req.method === 'GET' || req.method === 'HEAD' || !origin) return next();
  if (origin !== process.env.APP_URL) {
    return res.status(403).json({ error: 'Requests from other websites are not allowed' });
  }
  next();
}
