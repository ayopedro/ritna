import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

/**
 * postgres.js, not Bun's built-in `sql`: before Bun 1.4 that client hangs, or gives one query another
 * query's rows, when different queries run at once (tests/integration/db-concurrency.test.ts).
 * Kept on globalThis so every route bundle and dev reload shares one pool.
 */
const shared = globalThis as typeof globalThis & { ritnaPostgres?: postgres.Sql };
const client = (shared.ritnaPostgres ??= postgres(process.env.DATABASE_URL ?? '', { max: 10 }));

/** Scripts must call `db.$client.end()` when finished, or open connections keep the process alive. */
export const db = drizzle({ client, schema });
