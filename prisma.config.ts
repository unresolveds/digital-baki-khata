import { defineConfig, env } from 'prisma/config';
import 'dotenv/config';

// Prisma 7 moved connection config out of schema.prisma into this file.
// `datasource.url` here is used by the CLI only (migrate/db push/studio)
// — it should be the DIRECT (unpooled) connection, since a transaction-
// mode pooler doesn't support the prepared statements migrations need.
// The RUNTIME connection (which may be pooled) is configured separately
// in lib/prisma.ts via a driver adapter passed to `new PrismaClient()`.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DIRECT_URL'),
  },
});
