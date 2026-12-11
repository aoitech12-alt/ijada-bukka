# Bukka: the practice app for Ijada Full-Stack Web Development

**Bukka** is an ordering app for Mama Titi's Bukka, a small (made-up)
restaurant in Yaba, Lagos. You build it step by step in the Ijada
**Full-Stack Web Development** course: HTML and CSS, then JavaScript, React,
an Express API with PostgreSQL, logins, Paystack test payments, tests, and
finally a live deployment.

## How the folders work

Each `lab-XX-YY` folder is the **finished code for that lab**, which is also
the **starting point for the next lab**. Stuck? Copy the folder of the lab
before yours and carry on from there.

| Folder | Lab | What's in it |
|---|---|---|
| `lab-01-02` | 1.2 | Menu and order pages in semantic, accessible HTML |
| `lab-01-03` | 1.3 | Mobile-first CSS with Flexbox and Grid |
| `lab-02-01` | 2.1 | Cart maths in JavaScript, with tests (`npm test`) |
| `lab-02-02` | 2.2 | A working cart on the page (DOM, events, localStorage) |
| `lab-02-03` | 2.3 | The menu loaded with `fetch`; loading and error states |
| `lab-03-01` | 3.1 | React components with Vite (`web/`) |
| `lab-03-02` | 3.2 | State, events and a checkout form |
| `lab-03-03` | 3.3 | Effects, data fetching and React Router |
| `lab-03-04` | 3.4 | App structure, cart context and Tailwind CSS |
| `lab-04-01` | 4.1 | An Express REST API (`api/`), data in memory |
| `lab-04-02` | 4.2 | SQL by hand: tables, seed data, practice queries |
| `lab-04-03` | 4.3 | The API on PostgreSQL: safe queries, transactions, Zod |
| `lab-04-04` | 4.4 | Owner accounts: bcrypt, sessions, protected routes |
| `lab-05-01` | 5.1 | React talking to the real API; owner dashboard |
| `lab-05-02` | 5.2 | Tests: Vitest, Testing Library, Supertest |
| `lab-05-03` | 5.3 | Paystack (test mode), dish photos, security basics |
| `lab-05-04` | 5.4 | GitHub Actions CI and deployment files |

Lab 1.1 is setting up your computer, so it has no folder. Module 6 is your
own capstone app.

## Running a lab

- **Labs 1.2–1.3:** open `index.html` in your browser.
- **Labs 2.1–2.3:** they use JavaScript modules, which need a local server.
  Use VS Code's *Live Server*, or run `npx serve .` inside the folder.
- **Labs 3.x:** `cd web && npm install && npm run dev`.
- **Labs 4.x–5.x:** see the steps in `lab-05-04/README.md`. In short: copy
  `api/.env.example` to `api/.env` and fill it in, then
  `npm install && npm run db:migrate && npm run db:seed && npm run dev` in
  `api/`, and `npm install && npm run dev` in `web/`.

You need **Node.js 24** and, from Lab 4.2, **PostgreSQL 16** (installed
locally, or a free database on neon.tech).

## Safety notes

- Paystack is used in **test mode** only. Put a test key (`sk_test_…`) in your
  `.env`, never a live key, and never commit `.env` to Git.
- The phone numbers, emails and orders in the sample data are made up.
