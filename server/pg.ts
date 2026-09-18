import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { Pool, types, type PoolClient, type QueryResultRow } from 'pg';
import { Contact, Transaction, ShopSettings } from '../src/types';

// Static imports are evaluated before the importing module's own top-level
// code runs, so a caller's own `dotenv.config()` call (in server.ts,
// migrate.ts, etc.) executes too late to matter here — load env vars
// directly in this module, at the point DATABASE_URL is actually read.
dotenv.config();

// Postgres returns NUMERIC as a string by default (to avoid silent float
// precision loss). This app treats amounts/balances as plain JS numbers
// throughout, so parse them back explicitly. OID 1700 = numeric.
types.setTypeParser(1700, (val) => parseFloat(val));

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    'DATABASE_URL is not set. Add a PostgreSQL connection string to your .env ' +
      '(or Vercel project environment variables) — see .env.example.'
  );
}

// Most hosted Postgres providers (Neon, Supabase, Vercel Postgres, Render,
// RDS) require SSL and don't present a certificate the default Node trust
// store recognizes. An explicit sslmode= in the connection string always
// wins (leave `ssl` undefined so pg's own connection-string parsing honors
// it); otherwise assume SSL is needed unless the host is a loopback address
// or looks like a private/internal network target (Docker Compose service
// names, host.docker.internal, RFC1918 ranges) — those almost never speak
// TLS. This is a heuristic, not a guarantee: a self-hosted DB with a public
// hostname that doesn't use SSL, or one that does but isn't covered by the
// pattern below, needs an explicit `?sslmode=` to get the right answer.
const PRIVATE_HOST_PATTERN =
  /^(localhost|127(\.\d{1,3}){3}|\[?::1\]?|0\.0\.0\.0|10(\.\d{1,3}){3}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}|192\.168(\.\d{1,3}){2}|.*\.local|host\.docker\.internal)$/i;

function resolveSslOption(connString: string): { rejectUnauthorized: boolean } | undefined {
  let host = '';
  let hasExplicitSslMode = false;
  try {
    // Match only the actual hostname — not the previous regex-over-the-whole-
    // string approach, which could be fooled by "localhost" or "127.0.0.1"
    // appearing incidentally in a password, database name, or other param.
    const url = new URL(connString);
    host = url.hostname;
    hasExplicitSslMode = url.searchParams.has('sslmode');
  } catch {
    // DATABASE_URL isn't a URL the WHATWG parser accepts (e.g. a bare libpq
    // keyword/value string) — fall back to a best-effort extraction.
    hasExplicitSslMode = /[?&]sslmode=/.test(connString);
    host = connString.match(/@([^/?]+)/)?.[1]?.split(':')[0] || '';
  }

  if (hasExplicitSslMode) return undefined;
  if (PRIVATE_HOST_PATTERN.test(host)) return undefined;
  return { rejectUnauthorized: false };
}

const ssl = resolveSslOption(connectionString);

// A module-level singleton. On a traditional long-running server this pool
// lives for the process lifetime. On Vercel serverless, the module (and
// this pool) is reused across warm invocations of the same container, so
// keep `max` low — each concurrent container gets its own pool, and a
// serverless deployment can have many containers alive at once.
export const pool = new Pool({
  connectionString,
  ssl,
  max: process.env.VERCEL ? 1 : 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

pool.on('error', (err) => {
  // Fired for errors on idle clients (e.g. the DB dropped a connection).
  // Let the pool recycle it — don't crash the process over a stale connection.
  console.error('Unexpected error on idle Postgres client:', err.message);
});

export async function query<T extends QueryResultRow = any>(
  text: string,
  params?: any[]
): Promise<T[]> {
  const result = await pool.query<T>(text, params);
  return result.rows;
}

/** Runs `fn` inside a single connection with BEGIN/COMMIT/ROLLBACK, for
 * multi-statement writes (like the balance update + transaction insert)
 * that must be atomic under concurrent requests. */
export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

const SCHEMA_SQL_PATH = path.join(process.cwd(), 'db', 'schema.sql');

const DEFAULT_SETTINGS_SEED = {
  shopName: process.env.SHOP_NAME || 'মেসার্স সুজন স্টোর',
  ownerName: 'মোঃ সুজন মিয়া',
  phone: '01712345678',
  address: 'নতুন বাজার, ঢাকা',
  twilioWhatsAppNumber: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886',
};

const SEED_CONTACTS: Contact[] = [
  {
    _id: 'c_1', id: 'c_1', name: 'মোঃ রফিকুল ইসলাম', phone: '01711223344',
    currentBalance: -2450, address: 'বাড়ি নং ১২, রোড ৩, মিরপুর', note: 'মাসিক বাকি খদ্দের',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
  },
  {
    _id: 'c_2', id: 'c_2', name: 'আব্দুর রহমান', phone: '01822334455',
    currentBalance: -850, address: 'দোকানের পাশের গলি', note: 'মুদি মালামাল নেয়',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
  },
  {
    _id: 'c_3', id: 'c_3', name: 'ফাতেমা বেগম', phone: '01933445566',
    currentBalance: 0, address: 'পশ্চিম পাড়া', note: 'নিয়মিত নগদ ও বাকি পরিশোধ করে',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
  {
    _id: 'c_4', id: 'c_4', name: 'মোঃ সুমন মিয়া', phone: '01644556677',
    currentBalance: -1200, address: 'বাজার রোড', note: 'চা-নাস্তার বাকি',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
];

const SEED_TRANSACTIONS: Transaction[] = [
  {
    _id: 't_1', id: 't_1', contactId: 'c_1', contactName: 'মোঃ রফিকুল ইসলাম', contactPhone: '01711223344',
    type: 'credit', flow: 'out', amount: 1500, description: 'মিনিকেট চাল ২৫ কেজি, সোয়াবিন তেল ৫ লিটার', imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    whatsAppStatus: 'sent',
    whatsAppMessage: 'প্রিয় মোঃ রফিকুল ইসলাম,\nআপনার খাতায় ৳1500 টাকা বাকি (Baki) এন্ট্রি করা হয়েছে।\nআপনার বর্তমান মোট বাকি/জমা হিসাব: ৳1500 টাকা।\n- ধন্যবাদ, মেসার্স সুজন স্টোর।',
  },
  {
    _id: 't_2', id: 't_2', contactId: 'c_1', contactName: 'মোঃ রফিকুল ইসলাম', contactPhone: '01711223344',
    type: 'credit', flow: 'out', amount: 950, description: 'ডাল, মসুর ও মশলা সামগ্রী', imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    whatsAppStatus: 'sent',
    whatsAppMessage: 'প্রিয় মোঃ রফিকুল ইসলাম,\nআপনার খাতায় ৳950 টাকা বাকি (Baki) এন্ট্রি করা হয়েছে।\nআপনার বর্তমান মোট বাকি/জমা হিসাব: ৳2450 টাকা।\n- ধন্যবাদ, মেসার্স সুজন স্টোর।',
  },
  {
    _id: 't_3', id: 't_3', contactId: 'c_2', contactName: 'আব্দুর রহমান', contactPhone: '01822334455',
    type: 'credit', flow: 'out', amount: 1850, description: 'চিনি, আটা ও গুঁড়া দুধ', imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    whatsAppStatus: 'sent',
  },
  {
    _id: 't_4', id: 't_4', contactId: 'c_2', contactName: 'আব্দুর রহমান', contactPhone: '01822334455',
    type: 'credit', flow: 'in', amount: 1000, description: 'বাকি থেকে আংশিক নগদ পরিশোধ', imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    whatsAppStatus: 'sent',
    whatsAppMessage: 'প্রিয় আব্দুর রহমান,\nআপনার বাকি হিসাব থেকে ৳1000 টাকা পরিশোধ করা হয়েছে।\nআপনার বর্তমান মোট বাকি/জমা হিসাব: ৳850 টাকা।\n- ধন্যবাদ, মেসার্স সুজন স্টোর।',
  },
  {
    _id: 't_5', id: 't_5', contactId: 'c_3', contactName: 'ফাতেমা বেগম', contactPhone: '01933445566',
    type: 'cash', flow: 'in', amount: 620, description: 'নগদে ডিম, পেঁয়াজ ও আলু ক্রয়', imageUrl: '',
    date: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    whatsAppStatus: 'simulated',
  },
];

/** Reads the repo's committed data/khata.json (if present) so a custom
 * seed carries over to the first Postgres migration, instead of always
 * falling back to the hardcoded demo data above. */
function loadBundledSeed(): { contacts: Contact[]; transactions: Transaction[]; settings: Partial<ShopSettings> } | null {
  try {
    const seedFile = path.join(process.cwd(), 'data', 'khata.json');
    if (!fs.existsSync(seedFile)) return null;
    const parsed = JSON.parse(fs.readFileSync(seedFile, 'utf-8'));
    return {
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : SEED_CONTACTS,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : SEED_TRANSACTIONS,
      settings: parsed.settings || {},
    };
  } catch {
    return null;
  }
}

// Arbitrary but fixed key for the schema-bootstrap advisory lock — every
// process running this app must agree on it so they serialize against each
// other instead of racing. Never change this value; a rolling deploy with
// two different keys in flight would defeat the lock entirely.
const MIGRATION_LOCK_KEY = 891_072_364;

let readyPromise: Promise<void> | null = null;

/** Idempotent schema + seed bootstrap, memoized per process. Call this at
 * the top of every db.ts method — cheap after the first call (it's just
 * returning the same resolved promise), and it means both the
 * long-running server and a cold Vercel serverless invocation always
 * have a ready schema before their first real query, with no separate
 * deploy step required.
 *
 * `CREATE TABLE/INDEX IF NOT EXISTS` is NOT safe against concurrent
 * sessions on an empty database — two connections can both pass the
 * "doesn't exist yet" catalog check before either commits, and one fails
 * with a duplicate-key error on a system catalog. `readyPromise` only
 * dedupes calls within one process, which does nothing when multiple
 * Vercel containers (or multiple long-running instances) cold-start at
 * once against a fresh database. A session-level Postgres advisory lock
 * serializes the bootstrap across *processes* too: every caller queues on
 * `pg_advisory_lock` and only one actually runs the DDL at a time. */
export function ensureReady(): Promise<void> {
  if (!readyPromise) {
    readyPromise = (async () => {
      const client = await pool.connect();
      try {
        await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK_KEY]);
        try {
          await runMigrationAndSeed(client);
        } finally {
          await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK_KEY]);
        }
      } finally {
        client.release();
      }
    })().catch((err) => {
      // Let the next call retry the migration instead of caching a failure forever.
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}

async function runMigrationAndSeed(client: PoolClient): Promise<void> {
  const schemaSql = fs.readFileSync(SCHEMA_SQL_PATH, 'utf-8');
  await client.query(schemaSql);

  const {
    rows: [{ count }],
  } = await client.query<{ count: number }>('SELECT COUNT(*)::int AS count FROM contacts');
  if (Number(count) === 0) {
    const seed = loadBundledSeed();
    const contacts = seed?.contacts ?? SEED_CONTACTS;
    const transactions = seed?.transactions ?? SEED_TRANSACTIONS;

    await client.query('BEGIN');
    try {
      for (const c of contacts) {
        await client.query(
          `INSERT INTO contacts (id, name, phone, address, note, current_balance, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING`,
          [c._id || c.id, c.name, c.phone, c.address || '', c.note || '', c.currentBalance || 0, c.createdAt, c.updatedAt || null]
        );
      }
      for (const t of transactions) {
        await client.query(
          `INSERT INTO transactions
             (id, contact_id, contact_name, contact_phone, type, flow, amount, description, image_url, date, created_at, whatsapp_status, whatsapp_message)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
           ON CONFLICT (id) DO NOTHING`,
          [
            t._id || t.id, t.contactId, t.contactName || '', t.contactPhone || '', t.type, t.flow,
            t.amount, t.description || '', t.imageUrl || '', t.date, t.createdAt,
            t.whatsAppStatus || null, t.whatsAppMessage || null,
          ]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    }
  }

  const settingsSeed = { ...DEFAULT_SETTINGS_SEED, ...(loadBundledSeed()?.settings || {}) };
  await client.query(
    `INSERT INTO settings (id, shop_name, owner_name, phone, address, twilio_whatsapp_number)
     VALUES ('default', $1, $2, $3, $4, $5)
     ON CONFLICT (id) DO NOTHING`,
    [settingsSeed.shopName, settingsSeed.ownerName, settingsSeed.phone, settingsSeed.address, settingsSeed.twilioWhatsAppNumber]
  );
}
