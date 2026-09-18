import dotenv from 'dotenv';
dotenv.config();

import { ensureReady, pool } from './pg';

/**
 * Standalone migration runner: `npm run db:migrate`. Applies db/schema.sql
 * and seeds demo data if the contacts table is empty, then exits. Useful
 * for a CI/deploy step or just running once against a fresh database —
 * the app also does this lazily on its own first query, so this script is
 * a convenience, not a requirement.
 */
async function main() {
  console.log('Running Postgres migration + seed check...');
  await ensureReady();
  console.log('Done: schema is up to date.');
  await pool.end();
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exitCode = 1;
});
