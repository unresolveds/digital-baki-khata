import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

// Next.js loads .env files itself for routes served through it, so this is
// a no-op there (dotenv never overwrites an already-set var) — but this
// module is also imported directly by standalone scripts run via tsx
// (prisma/seed.ts), which need it loaded explicitly. Self-contained here
// so it works regardless of what the caller does or doesn't do first.

// Most hosted Postgres providers (Neon, Supabase, Vercel Postgres, Render,
// RDS) require SSL and don't present a certificate the default Node trust
// store recognizes. An explicit sslmode= in the connection string always
// wins (leave `ssl` undefined so pg's own connection-string parsing honors
// it); otherwise assume SSL is needed unless the host is a loopback address
// or looks like a private/internal network target (Docker Compose service
// names, host.docker.internal, RFC1918 ranges) — those almost never speak
// TLS. This is a heuristic, not a guarantee: a self-hosted DB with a
// public hostname that doesn't use SSL, or one that does but isn't
// covered by the pattern below, needs an explicit `?sslmode=` to get the
// right answer.
const PRIVATE_HOST_PATTERN =
  /^(localhost|127(\.\d{1,3}){3}|\[?::1\]?|0\.0\.0\.0|10(\.\d{1,3}){3}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}|192\.168(\.\d{1,3}){2}|.*\.local|host\.docker\.internal)$/i;

function resolveSslOption(connString: string): { rejectUnauthorized: boolean } | undefined {
  let host = '';
  let hasExplicitSslMode = false;
  try {
    // Match only the actual hostname, not the whole connection string —
    // avoids being fooled by "localhost"/"127.0.0.1" appearing incidentally
    // in a password, database name, or other param.
    const url = new URL(connString);
    host = url.hostname;
    hasExplicitSslMode = url.searchParams.has('sslmode');
  } catch {
    // DATABASE_URL isn't a URL the WHATWG parser accepts (e.g. a bare libpq
    // keyword/value string) — fall back to a best-effort extraction. Split
    // on the LAST '@' (not the first): a password containing an unescaped
    // '@' would otherwise have part of it mistaken for the host.
    hasExplicitSslMode = /[?&]sslmode=/.test(connString);
    const afterAt = connString.slice(connString.lastIndexOf('@') + 1);
    host = afterAt.split(/[/?]/)[0]?.split(':')[0] || '';
  }

  if (hasExplicitSslMode) return undefined;
  if (PRIVATE_HOST_PATTERN.test(host)) return undefined;
  return { rejectUnauthorized: false };
}

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL is not set. Add a PostgreSQL connection string to your .env ' +
        '(or Vercel project environment variables) — see .env.example.'
    );
  }

  // A pg.Pool is what actually holds connections; the Prisma driver
  // adapter just wraps it. Sized down to 1 on Vercel, where this module
  // (and its pool) is reused across warm invocations of the same
  // container, but a serverless deployment can have many containers
  // alive at once — each with its own pool.
  const pool = new Pool({
    connectionString,
    ssl: resolveSslOption(connectionString),
    max: process.env.VERCEL ? 1 : 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

  pool.on('error', (err) => {
    // Fired for errors on idle clients (e.g. the DB dropped a connection).
    // Let the pool recycle it — don't crash the process over a stale connection.
    console.error('Unexpected error on idle Postgres client:', err.message);
  });

  return new PrismaClient({
    adapter: new PrismaPg(pool),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
}

// Standard Next.js + Prisma singleton: without this, Next's dev-mode hot
// reload would create a fresh PrismaClient (and a fresh pg.Pool) on every
// file save.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
