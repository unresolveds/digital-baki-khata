# Digital Baki Khata

ডিজিটাল বাকি ও ক্যাশ খাতা — a Bengali-language customer ledger app for small shops:
track customer credit (baki) and cash transactions, running balances, and
WhatsApp payment reminders.

## Run locally

**Prerequisites:** Node.js, and either Docker (for the bundled Postgres) or
your own PostgreSQL instance.

1. Install dependencies:
   `npm install`
2. Start a local Postgres (or point `DATABASE_URL` at your own):
   `npm run db:up`
3. Copy `.env.example` to `.env` and fill in `DATABASE_URL` (the default in
   `.env.example` already matches the `db:up` container) and, optionally,
   Twilio credentials for real WhatsApp sending.
4. Run the app:
   `npm run dev`

The database schema and demo seed data are applied automatically on first
request — no separate migration step is required, though `npm run
db:migrate` is available to run it explicitly (e.g. as a deploy step).

## Deploying

- **Vercel:** `vercel.json` is already configured (serverless API at
  `api/index.ts`, static frontend build). You must add a `DATABASE_URL`
  environment variable in the Vercel project settings pointing at a real
  hosted Postgres (e.g. Neon, Supabase, or Vercel Postgres) — the app will
  not start without it, and it cannot reach a local Docker container.
- **Traditional Node hosting** (Docker, a VPS, etc.): `npm run build` then
  `npm start`.

## Scripts

| Script              | Purpose                                             |
| -------------------- | ---------------------------------------------------- |
| `npm run dev`        | Local dev server (Vite + Express, hot reload)        |
| `npm run build`      | Production build: client bundle + server bundle      |
| `npm run build:client` | Client bundle only (used by the Vercel build)      |
| `npm start`           | Run the built production server                     |
| `npm run db:up`       | Start the local Postgres container                   |
| `npm run db:down`     | Stop it                                               |
| `npm run db:migrate`  | Apply the schema/seed explicitly                     |
| `npm run lint`        | Type-check with `tsc --noEmit`                        |
