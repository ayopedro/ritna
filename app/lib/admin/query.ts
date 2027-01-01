import { and, asc, desc, eq, ilike, or, sql, type SQL } from 'drizzle-orm';
import { QueryBuilder } from 'drizzle-orm/pg-core';
import { customers, orders, waitlist } from '@/app/lib/db/schema';
import type { AdminRecordsQuery } from '@/app/lib/types';

/**
 * Checkout stores emails lowercased; the waitlist keeps them as typed. A waitlist
 * entry "is a customer" when its normalised email has a customer row, and every
 * customer row is created together with an order (paid or not).
 */
export const waitlistEmailKey = sql`lower(trim(${waitlist.email}))`;
export const waitlistIsCustomer = sql<boolean>`exists (select 1 from ${customers} where ${customers.email} = ${waitlistEmailKey})`;
export const customerFromWaitlist = sql<boolean>`exists (select 1 from ${waitlist} where ${waitlistEmailKey} = ${customers.email})`;
export const customerWaitlistCategory = sql<string | null>`(select ${waitlist.category}::text from ${waitlist} where ${waitlistEmailKey} = ${customers.email} order by ${waitlist.createdAt} limit 1)`;

/** One row of order totals per customer, joined onto the customers list. */
export const customerOrderStats = new QueryBuilder()
  .select({
    customerId: orders.customerId,
    orderCount: sql<number>`count(*)::int`.as('order_count'),
    paidOrders: sql<number>`(count(*) filter (where ${orders.paymentStatus} = 'succeeded'))::int`.as('paid_orders'),
    totalSpent: sql<number>`coalesce(sum(${orders.totalAmount}) filter (where ${orders.paymentStatus} = 'succeeded'), 0)::int`.as('total_spent'),
    lastOrderAt: sql<string>`max(${orders.createdAt})`.mapWith((value: string) => new Date(value).toISOString()).as('last_order_at'),
  })
  .from(orders)
  .groupBy(orders.customerId)
  .as('customer_order_stats');

export function adminRecordQuery(query: AdminRecordsQuery) {
  const pattern = `%${query.search.replace(/[\\%_]/g, '\\$&')}%`;
  const direction = query.direction === 'asc' ? asc : desc;
  const conditions: (SQL | undefined)[] = [];
  let columns: Record<string, SQL | typeof orders.id | unknown>;
  let tieBreaker;

  if (query.kind === 'orders') {
    const name = sql<string>`concat_ws(' ', ${customers.firstName}, ${customers.lastName})`;
    const payment = sql<string>`case when ${orders.paymentStatus} = 'succeeded' then 'Paid' else ${orders.paymentStatus}::text end`;
    const address = sql<string>`concat_ws(', ', ${orders.shippingAddressLine1}, ${orders.shippingAddressLine2}, ${orders.shippingCity}, ${orders.shippingState})`;
    // Admins see "completed" orders as "Delivered", so search by that word too.
    const status = sql<string>`case when ${orders.status} = 'completed' then 'Delivered' else ${orders.status}::text end`;
    columns = {
      id: orders.id,
      reference: orders.reference,
      customer: name,
      email: customers.email,
      phone: orders.shippingPhone,
      address,
      status: orders.status,
      payment,
      createdAt: orders.createdAt,
    };
    tieBreaker = orders.id;
    if (query.search)
      conditions.push(
        or(
          ilike(orders.reference, pattern),
          ilike(sql`${orders.id}::text`, pattern),
          ilike(name, pattern),
          ilike(customers.email, pattern),
          ilike(orders.shippingPhone, pattern),
          ilike(address, pattern),
          ilike(status, pattern),
          ilike(payment, pattern),
        ),
      );
    if (query.segment === 'matched')
      conditions.push(and(eq(orders.paymentStatus, 'succeeded'), eq(orders.status, 'pending')));
    if (query.segment === 'unmatched') conditions.push(eq(orders.status, 'completed'));
  } else if (query.kind === 'waitlist') {
    const name = sql<string>`concat_ws(' ', ${waitlist.firstName}, ${waitlist.lastName})`;
    columns = {
      name,
      email: waitlist.email,
      phone: waitlist.phone,
      category: waitlist.category,
      customer: waitlistIsCustomer,
      createdAt: waitlist.createdAt,
    };
    tieBreaker = waitlist.id;
    if (query.search)
      conditions.push(
        or(
          ilike(name, pattern),
          ilike(waitlist.email, pattern),
          ilike(waitlist.phone, pattern),
          ilike(sql`${waitlist.category}::text`, pattern),
        ),
      );
    if (query.segment === 'matched') conditions.push(waitlistIsCustomer);
    if (query.segment === 'unmatched') conditions.push(sql`not ${waitlistIsCustomer}`);
  } else {
    const name = sql<string>`concat_ws(' ', ${customers.firstName}, ${customers.lastName})`;
    columns = {
      name,
      email: customers.email,
      phone: customers.phone,
      orders: customerOrderStats.orderCount,
      spent: customerOrderStats.totalSpent,
      lastOrderAt: customerOrderStats.lastOrderAt,
      source: customerFromWaitlist,
      createdAt: customers.createdAt,
    };
    tieBreaker = customers.id;
    if (query.search)
      conditions.push(
        or(ilike(name, pattern), ilike(customers.email, pattern), ilike(customers.phone, pattern)),
      );
    if (query.segment === 'matched') conditions.push(customerFromWaitlist);
    if (query.segment === 'unmatched') conditions.push(sql`not ${customerFromWaitlist}`);
  }

  const sortColumn = (columns[query.sort] ?? columns.createdAt) as SQL;
  return {
    where: and(...conditions),
    orderBy: [direction(sortColumn), asc(tieBreaker)],
  };
}
