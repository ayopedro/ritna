import { expect, test } from 'bun:test';
import { asc, count, eq } from 'drizzle-orm';
import { db } from '../../app/lib/db';
import { adminSessions, books, reviews } from '../../app/lib/db/schema';

/** A query that hangs becomes a readable failure instead of a stuck test. */
const settle = (query: Promise<unknown>) =>
  Promise.race([query, new Promise((resolve) => setTimeout(() => resolve('hung'), 5_000))]);

// Bun's built-in client (before 1.4) hung or swapped rows when different queries shared the pool,
// including lookups that should find nothing. Real tables on purpose: simpler queries hid it.
const queries = {
  'lookup with no match': async () =>
    db.select({ adminId: adminSessions.adminId }).from(adminSessions).where(eq(adminSessions.tokenHash, '0'.repeat(64))).limit(1),
  books: async () => db.select({ id: books.id, title: books.title }).from(books).orderBy(asc(books.id)),
  'early reviews': async () => db.select().from(reviews).orderBy(asc(reviews.displayOrder), asc(reviews.id)),
  'available books': async () => db.select({ value: count() }).from(books).where(eq(books.available, true)),
};

test('different queries running at once each get their own rows', async () => {
  const names = Object.keys(queries) as (keyof typeof queries)[];
  const alone = new Map<string, unknown>();
  for (const name of names) alone.set(name, await settle(queries[name]()));
  expect(alone.get('lookup with no match')).toEqual([]);

  const runs = Array.from({ length: 30 }, () => names).flat();
  const together = await Promise.all(runs.map((name) => settle(queries[name]())));
  const wrong = runs.filter((name, index) => !Bun.deepEquals(together[index], alone.get(name)));
  expect(wrong).toEqual([]);
}, 40_000);
