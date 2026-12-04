import { expect, test } from 'bun:test';
import { PgDialect } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { adminRecordsQuerySchema } from '../../app/lib/validators';
import { adminRecordQuery } from '../../app/lib/admin/query';

test('pagination validates bounds and entity-specific sort fields', () => {
  expect(adminRecordsQuerySchema.parse({ kind: 'orders' })).toMatchObject({
    page: 0,
    pageSize: 10,
    sort: 'createdAt',
    direction: 'desc',
  });
  for (const input of [
    { page: -1 },
    { pageSize: 10000 },
    { direction: 'invalid' },
    { search: 'a'.repeat(201) },
  ]) {
    expect(
      adminRecordsQuerySchema.safeParse({ kind: 'orders', ...input }).success,
    ).toBe(false);
  }
  expect(
    adminRecordsQuerySchema.safeParse({
      kind: 'orders',
      sort: 'phone',
    }).success,
  ).toBe(true);
  expect(
    adminRecordsQuerySchema.safeParse({
      kind: 'waitlist',
      sort: 'phone',
      pageSize: '25',
      page: '2',
    }).success,
  ).toBe(true);
});

test('search is parameterized and wildcards are escaped', () => {
  const query = adminRecordsQuerySchema.parse({
    kind: 'orders',
    search: "50%_O'Reilly",
    sort: 'payment',
  });
  const parts = adminRecordQuery(query);
  const compiled = new PgDialect().sqlToQuery(
    sql`select 1 where ${parts.where} order by ${sql.join(parts.orderBy, sql`, `)}`,
  );
  expect(compiled.sql).not.toContain("O'Reilly");
  expect(compiled.params).toContain("%50\\%\\_O'Reilly%");
  expect(compiled.sql).toContain('"orders"."id" asc');
});

test('admin orders can search and sort by readable order reference', () => {
  const query = adminRecordsQuerySchema.parse({
    kind: 'orders',
    search: 'RITNA-8F3A91C7D2B6',
    sort: 'reference',
    direction: 'asc',
  });
  const parts = adminRecordQuery(query);
  const compiled = new PgDialect().sqlToQuery(
    sql`select 1 where ${parts.where} order by ${sql.join(parts.orderBy, sql`, `)}`,
  );
  expect(compiled.sql).toContain('"orders"."reference" ilike');
  expect(compiled.sql).toContain('"orders"."reference" asc');
  expect(compiled.params).toContain('%RITNA-8F3A91C7D2B6%');
});

test('customers and waitlist expose their own sort columns and segments', () => {
  for (const sort of ['orders', 'spent', 'lastOrderAt', 'source'])
    expect(adminRecordsQuerySchema.safeParse({ kind: 'customers', sort }).success).toBe(true);
  expect(adminRecordsQuerySchema.safeParse({ kind: 'waitlist', sort: 'customer' }).success).toBe(true);
  expect(adminRecordsQuerySchema.safeParse({ kind: 'customers', sort: 'reference' }).success).toBe(false);
  expect(adminRecordsQuerySchema.safeParse({ kind: 'waitlist', segment: 'unmatched' }).success).toBe(true);
  expect(adminRecordsQuerySchema.safeParse({ kind: 'orders', segment: 'matched' }).success).toBe(true);
  expect(adminRecordsQuerySchema.safeParse({ kind: 'waitlist', segment: 'everyone' }).success).toBe(false);
});

test('waitlist segments match customers by case-insensitive email', () => {
  const compile = (segment: 'matched' | 'unmatched') => {
    const parts = adminRecordQuery(adminRecordsQuerySchema.parse({ kind: 'waitlist', segment }));
    return new PgDialect().sqlToQuery(sql`select 1 where ${parts.where}`).sql;
  };
  expect(compile('matched')).toContain('exists (select 1 from "customers" where "customers"."email" = lower(trim("waitlist"."email")))');
  expect(compile('unmatched')).toMatch(/not exists \(select 1 from "customers"/);
});

test('order segments split paid orders still to deliver from delivered ones', () => {
  const compile = (segment: 'matched' | 'unmatched') => {
    const parts = adminRecordQuery(adminRecordsQuerySchema.parse({ kind: 'orders', segment }));
    return new PgDialect().sqlToQuery(sql`select 1 where ${parts.where}`);
  };
  const toDeliver = compile('matched');
  expect(toDeliver.sql).toContain('"payment_status" = $');
  expect(toDeliver.sql).toContain('"orderStatus" = $');
  expect(toDeliver.params).toEqual(['succeeded', 'pending']);
  expect(compile('unmatched').params).toEqual(['completed']);
});

test('order search matches the Delivered label', () => {
  const parts = adminRecordQuery(adminRecordsQuerySchema.parse({ kind: 'orders', search: 'delivered' }));
  expect(new PgDialect().sqlToQuery(sql`select 1 where ${parts.where}`).sql).toContain("then 'Delivered'");
});
