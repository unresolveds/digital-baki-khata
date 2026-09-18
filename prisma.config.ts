import { defineConfig } from 'prisma/config';
import 'dotenv/config';

// Prisma 7 moved connection config out of schema.prisma into this file.
// `datasource.url` here is used by the CLI only (migrate/db push/studio)
// — it should be the DIRECT (unpooled) connection, since a transaction-
// mode pooler doesn't support the prepared statements migrations need.
// The RUNTIME connection (which may be pooled) is configured separately
// in lib/prisma.ts via a driver adapter passed to `new PrismaClient()`.
//
// Deliberately using plain `process.env` here instead of prisma/config's
// `env()` helper: `env()` throws synchronously the moment this file is
// loaded if the variable is unset, which breaks commands that need no
// database connection at all (`prisma generate`, run via postinstall on
// every `npm install`) in any environment that hasn't set DIRECT_URL yet
// — including, concretely, a fresh Vercel project before its env vars are
// configured. Falling back to DATABASE_URL also means a single-URL setup
// (no separate pooler) works without requiring two identical env vars.
// A command that actually needs a working connection (migrate/db push)
// will still fail with Prisma's own clear connection error if neither is
// set or reachable — this just stops that failure from happening one
// step earlier, and for commands that don't need it at all.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env.DIRECT_URL || process.env.DATABASE_URL,
  },
});
