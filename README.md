# Digital Baki Khata

ডিজিটাল বাকি ও ক্যাশ খাতা — a Bengali-language customer ledger app for small shops:
track customer credit (baki) and cash transactions, running balances, and
WhatsApp payment reminders.

Built with **Next.js (App Router)**, **Prisma 7**, and **PostgreSQL**. There
is no separate backend server — the API lives entirely in Next.js Route
Handlers under `app/api/**`.

## Run locally

**Prerequisites:** Node.js, and either Docker (for the bundled Postgres) or
your own PostgreSQL instance.

1. Install dependencies:
   `npm install`
2. Start a local Postgres (or point at your own):
   `npm run db:up`
3. Copy `.env.example` to `.env`. The defaults already match the `db:up`
   container. Optionally add Twilio credentials for real WhatsApp sending.
4. Apply the schema:
   `npm run db:migrate`
5. Seed demo data (optional — safe to skip for a genuinely empty start):
   `npm run db:seed`
6. Run the app:
   `npm run dev`

## Deploying to Vercel

Vercel auto-detects this as a Next.js project — no `vercel.json` is needed.

1. Create a Postgres database with a provider that works well with
   serverless (Neon, Supabase, and Vercel Postgres are all good fits — they
   give you both a **pooled** and a **direct** connection string).
2. In the Vercel project's environment variables, set:
   - `DATABASE_URL` — the **pooled** connection string. Used for all runtime
     queries; a burst of concurrent serverless invocations would otherwise
     exhaust Postgres's connection limit.
   - `DIRECT_URL` — the **unpooled** connection string. Used only when
     running migrations during the build (`prisma migrate deploy`) — a
     transaction-mode pooler doesn't support the prepared statements
     migrations need.
   - Optionally `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`,
     `TWILIO_WHATSAPP_NUMBER`, `SHOP_NAME`.
   - Optionally `GEMINI_API_KEY` for the AI transaction auto-fill feature
     (below) — get one at https://aistudio.google.com/apikey.
3. Deploy. The build command (`npm run build`) runs
   `prisma generate && prisma migrate deploy && next build`, so the schema
   is always up to date before the app starts serving traffic — no manual
   migration step required.
4. Demo data is **not** seeded automatically on deploy (a production
   database shouldn't be silently populated with sample contacts). To seed
   it once, run `DATABASE_URL=... DIRECT_URL=... npm run db:seed` locally
   against the production database, or skip it entirely for a real deployment.

## AI transaction auto-fill

In the new-transaction form, uploading one or more product/receipt photos
(camera or file picker, up to 5 images) sends them to Gemini
(`app/api/ai/extract-transaction`) for OCR and product recognition, which
lists every distinct product it finds as its own row — each with its own
price input, auto-filled when that item's price is legible and left blank
for manual entry when it isn't (reading each item's own price is far more
reliable than trying to find one true total across a whole receipt, which
the original single-amount design struggled with). Rows can be edited,
deleted, or added by hand at any time. As long as the item list has at
least one row, the overall description and amount fields are **derived**
from it (joined names / summed prices) and shown read-only — there's no
separate, independently-editable copy of that data that could drift out of
sync with what's actually itemized; to change the total, edit the item
list. If nothing legible is found or `GEMINI_API_KEY` isn't set, the form
falls back to fully manual entry (empty item list, free description/amount
fields) with a non-blocking notice — it never prevents saving a
transaction. Only the first uploaded photo is kept as the transaction's
stored receipt image; the rest are used for recognition only.

## Scripts

| Script               | Purpose                                                        |
| --------------------- | --------------------------------------------------------------- |
| `npm run dev`         | Local dev server (Next.js + Turbopack, hot reload)             |
| `npm run build`       | `prisma generate && prisma migrate deploy && next build`       |
| `npm start`           | Run the built production server                                |
| `npm run lint`        | Type-check with `tsc --noEmit`                                  |
| `npm run db:up`       | Start the local Postgres container                              |
| `npm run db:down`     | Stop it                                                          |
| `npm run db:migrate`  | Create/apply a migration in dev (`prisma migrate dev`)          |
| `npm run db:seed`     | Seed demo data (idempotent — only seeds an empty database)      |
| `npm run db:studio`   | Open Prisma Studio, a GUI for browsing/editing the database     |
