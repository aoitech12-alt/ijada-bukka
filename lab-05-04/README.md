# Bukka

An ordering app for Mama Titi's Bukka, a small restaurant in Yaba, Lagos.
Built in the Ijada **Full-Stack Web Development** course.

- **web/**: React 19 + Vite + React Router + Tailwind CSS
- **api/**: Node.js 24 + Express 5 + PostgreSQL (pg) + Zod
- Payments: Paystack (test mode)
- Tests: Vitest, Testing Library, Supertest · CI: GitHub Actions
- Hosting: Vercel (web), Render (api), Neon (database)

## Run it on your computer

You need Node.js 24 and PostgreSQL 16 (or a free Neon database).

```bash
# 1. The API
cd api
cp .env.example .env          # then fill in DATABASE_URL and the rest
npm install
npm run db:migrate
npm run db:seed
npm run dev                   # http://localhost:3000/api/health

# 2. The website (in a second terminal)
cd web
npm install
npm run dev                   # http://localhost:5173
```

Create the first owner account (use the `OWNER_SIGNUP_CODE` from your `.env`):

```bash
curl -X POST localhost:3000/api/auth/signup -H "Content-Type: application/json" \
  -d '{"name":"Your Name","email":"you@example.com","password":"a-long-password","code":"YOUR_CODE"}'
```

Then log in at http://localhost:5173/owner/login.

## Tests

```bash
cd api && cp .env.test.example .env.test && npm test   # needs a separate bukka_test database
cd web && npm test
```

## Deploy

See Lesson 5.4. In short: Neon (database) → Render (`render.yaml`) → Vercel
(`web/`, with your Render address in `web/vercel.json`).
