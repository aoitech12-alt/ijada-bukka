import express from 'express';
import cookieParser from 'cookie-parser';
import { menuRouter } from './routes/menu.js';
import { ordersRouter } from './routes/orders.js';
import { authRouter } from './routes/auth.js';
import { adminRouter } from './routes/admin.js';

// The app is built here and started in server.js, so tests (Lab 5.2) can
// use the app without opening a real port.
export const app = express();

app.use(express.json({ limit: '20kb' })); // read JSON bodies, refuse huge ones
app.use(cookieParser());                  // fills req.cookies

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/menu', menuRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);

// Anything else under /api is a 404 in JSON, not an HTML page.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler: Express sends errors here (it has four arguments).
// `next` must be listed even though we don't use it.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Body is not valid JSON' });
  }
  // Express 5 sends errors from async route handlers here automatically.
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side' });
});
