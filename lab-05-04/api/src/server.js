import { app } from './app.js';

const PORT = process.env.PORT ?? 3000;

// Fail at start-up, not at the first customer, if something is missing.
for (const name of ['DATABASE_URL', 'OWNER_SIGNUP_CODE', 'APP_URL', 'PAYSTACK_SECRET_KEY']) {
  if (!process.env[name]) {
    console.error(`Missing ${name}. See .env.example.`);
    process.exit(1);
  }
}
if (process.env.PAYSTACK_SECRET_KEY.startsWith('sk_live_')) {
  console.warn('Warning: this is a LIVE Paystack key. Real money will move.');
}

app.listen(PORT, () => {
  console.log(`Bukka API on http://localhost:${PORT}`);
});
