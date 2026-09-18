-- Digital Baki Khata — PostgreSQL schema.
-- Idempotent: safe to run on every cold start / deploy. No destructive
-- statements — evolve this file with additive migrations only, or move to
-- a versioned migration tool if the schema needs to change shape later.

CREATE TABLE IF NOT EXISTS contacts (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  phone            TEXT NOT NULL,
  address          TEXT NOT NULL DEFAULT '',
  note             TEXT NOT NULL DEFAULT '',
  current_balance  NUMERIC NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS transactions (
  id                TEXT PRIMARY KEY,
  contact_id        TEXT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  contact_name      TEXT NOT NULL DEFAULT '',
  contact_phone     TEXT NOT NULL DEFAULT '',
  type              TEXT NOT NULL CHECK (type IN ('cash', 'credit')),
  flow              TEXT NOT NULL CHECK (flow IN ('in', 'out')),
  amount            NUMERIC NOT NULL CHECK (amount > 0),
  description       TEXT NOT NULL DEFAULT '',
  image_url         TEXT NOT NULL DEFAULT '',
  date              TIMESTAMPTZ NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  whatsapp_status   TEXT,
  whatsapp_message  TEXT
);

-- Powers getTransactions(contactId) and the customer ledger view.
CREATE INDEX IF NOT EXISTS idx_transactions_contact_id ON transactions (contact_id);
-- Powers getStats()'s "today" aggregate and the all-transactions history sort.
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions (date DESC);

-- Single-row table holding the shop profile. twilioConfigured is derived
-- from env vars at read time and intentionally not stored here.
CREATE TABLE IF NOT EXISTS settings (
  id                      TEXT PRIMARY KEY DEFAULT 'default',
  shop_name               TEXT NOT NULL,
  owner_name              TEXT NOT NULL,
  phone                   TEXT NOT NULL,
  address                 TEXT NOT NULL,
  twilio_whatsapp_number  TEXT NOT NULL
);
