import express from 'express';
import cookieParser from 'cookie-parser';
import { menuRouter } from './routes/menu.js';
import { ordersRouter } from './routes/orders.js';
import { authRouter } from './routes/auth.js';
import { adminRouter } from './routes/admin.js';
import { imagesRouter } from './routes/images.js';
import { paymentsRouter, paystackWebhook } from './routes/payments.js';
import { securityHeaders, loginLimiter, orderLimiter, sameOriginOnly } from './security.js';

export const app = express();

// On Render (and most hosts) a proxy sits in front of the app. This makes
// req.ip the visitor's real address, which the rate limits need.
app.set('trust proxy', 1);

app.use(securityHeaders);

// The webhook reads the raw body, so it comes BEFORE express.json().
app.post('/api/paystack/webhook', ...paystackWebhook);

app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
app.use('/api', sameOriginOnly);

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth/login', loginLimiter);
app.post('/api/orders', orderLimiter);
app.use('/api', imagesRouter);   // before /api/menu so /api/menu/:id/image is found
app.use('/api/menu', menuRouter);
app.use('/api/orders', ordersRouter);
app.use('/api', paymentsRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// `next` must be listed even though we don't use it.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Body is not valid JSON' });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'That photo is bigger than 1 MB' });
  }
  // Express 5 sends errors from async route handlers here automatically.
  // Log the details for us; show the visitor nothing they could misuse.
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side' });
});
