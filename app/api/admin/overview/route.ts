import { withApi } from '@/app/lib/api/handler';
import { and, count, desc, eq, gte, lt, sql, sum } from 'drizzle-orm';
import { db } from '@/app/lib/db';
import {
  books,
  customers,
  orderItems,
  orders,
  reviews,
  waitlist,
} from '@/app/lib/db/schema';
import { adminOverviewQuerySchema } from '@/app/lib/validators';
import { waitlistIsCustomer } from '@/app/lib/admin/query';
import { NextResponse } from 'next/server';

const TIME_ZONE = 'Africa/Lagos';
const DAY_MS = 86_400_000;
// Inlined (not a bind parameter) so SELECT and GROUP BY render the identical expression.
const ZONE_SQL = sql.raw(`'${TIME_ZONE}'`);

/** YYYY-MM-DD for a moment, in the store's time zone. */
function dayKey(date: Date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Drizzle builders are lazy, so they can be declared together and run one at a
 * time: a transaction holds one connection, so there is nothing to gain from sending them together.
 */
async function inOrder<const T extends readonly unknown[]>(
  queries: T,
): Promise<{ -readonly [K in keyof T]: Awaited<T[K]> }> {
  const results: unknown[] = [];
  for (const query of queries) results.push(await query);
  return results as { -readonly [K in keyof T]: Awaited<T[K]> };
}

export const GET = withApi(
  '/api/admin/overview',
  async (request) => {
    const parsed = adminOverviewQuerySchema.safeParse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    if (!parsed.success)
      return NextResponse.json(
        { success: false, message: 'Invalid overview range.' },
        { status: 400 },
      );
    const { days } = parsed.data;
    const now = new Date();
    const since = new Date(now.getTime() - days * DAY_MS);
    const previousSince = new Date(since.getTime() - days * DAY_MS);
    const paid = eq(orders.paymentStatus, 'succeeded');
    const orderDay = sql<string>`to_char(${orders.createdAt} at time zone ${ZONE_SQL}, 'YYYY-MM-DD')`;
    const paidCopies = sql<number>`coalesce(sum(${orderItems.quantity}) filter (where ${paid}), 0)`.mapWith(Number);
    const waitlistDay = sql<string>`to_char(${waitlist.createdAt} at time zone ${ZONE_SQL}, 'YYYY-MM-DD')`;

    const result = await db.transaction(
      async (tx) => {
        const [
          [totals],
          [waitlistCount],
          [reviewCount],
          [copiesSold],
          paymentRows,
          categoryRows,
          orderTimeline,
          waitlistTimeline,
          [previousOrders],
          [previousSignups],
          recentOrders,
          topBooks,
          [waitlistConverted],
          [customerCount],
        ] = await inOrder([
          tx
            .select({
              orderCount: sql<number>`count(*) filter (where ${paid})`.mapWith(Number),
              revenue: sql<number>`coalesce(sum(${orders.totalAmount}) filter (where ${paid}), 0)`.mapWith(Number),
              totalOrders: count(),
            })
            .from(orders),
          tx.select({ value: count() }).from(waitlist),
          tx.select({ value: count() }).from(reviews),
          tx
            .select({ value: sum(orderItems.quantity).mapWith(Number) })
            .from(orderItems)
            .innerJoin(orders, eq(orderItems.orderId, orders.id))
            .where(paid),
          tx
            .select({ status: orders.paymentStatus, value: count() })
            .from(orders)
            .groupBy(orders.paymentStatus),
          tx
            .select({ category: waitlist.category, value: count() })
            .from(waitlist)
            .groupBy(waitlist.category),
          tx
            .select({
              day: orderDay,
              orders: sql<number>`count(*) filter (where ${paid})`.mapWith(Number),
              revenue: sql<number>`coalesce(sum(${orders.totalAmount}) filter (where ${paid}), 0)`.mapWith(Number),
            })
            .from(orders)
            .where(gte(orders.createdAt, since))
            .groupBy(orderDay),
          tx
            .select({ day: waitlistDay, signups: count() })
            .from(waitlist)
            .where(gte(waitlist.createdAt, since))
            .groupBy(waitlistDay),
          tx
            .select({
              orders: count(),
              revenue: sql<number>`coalesce(sum(${orders.totalAmount}), 0)`.mapWith(Number),
            })
            .from(orders)
            .where(and(paid, gte(orders.createdAt, previousSince), lt(orders.createdAt, since))),
          tx
            .select({ value: count() })
            .from(waitlist)
            .where(and(gte(waitlist.createdAt, previousSince), lt(waitlist.createdAt, since))),
          tx
            .select({
              id: orders.id,
              reference: orders.reference,
              firstName: customers.firstName,
              lastName: customers.lastName,
              amount: orders.totalAmount,
              paymentStatus: orders.paymentStatus,
              createdAt: orders.createdAt,
            })
            .from(orders)
            .innerJoin(customers, eq(orders.customerId, customers.id))
            .orderBy(desc(orders.createdAt), desc(orders.id))
            .limit(6),
          tx
            .select({
              id: books.id,
              title: books.title,
              type: books.type,
              copies: paidCopies,
              revenue: sql<number>`coalesce(sum(${orderItems.quantity} * ${orderItems.unitPrice}) filter (where ${paid}), 0)`.mapWith(Number),
            })
            .from(books)
            .leftJoin(orderItems, eq(orderItems.bookId, books.id))
            .leftJoin(orders, eq(orderItems.orderId, orders.id))
            .groupBy(books.id, books.title, books.type)
            .orderBy(desc(paidCopies), books.title)
            .limit(5),
          tx.select({ value: count() }).from(waitlist).where(waitlistIsCustomer),
          tx.select({ value: count() }).from(customers),
        ]);

        const ordersByDay = new Map(orderTimeline.map((row) => [row.day, row]));
        const signupsByDay = new Map(waitlistTimeline.map((row) => [row.day, row.signups]));
        const timeline = Array.from({ length: days }, (_, index) => {
          const date = dayKey(new Date(now.getTime() - (days - 1 - index) * DAY_MS));
          return {
            date,
            orders: ordersByDay.get(date)?.orders ?? 0,
            revenue: ordersByDay.get(date)?.revenue ?? 0,
            signups: signupsByDay.get(date) ?? 0,
          };
        });
        const current = timeline.reduce(
          (acc, day) => ({
            orders: acc.orders + day.orders,
            revenue: acc.revenue + day.revenue,
            signups: acc.signups + day.signups,
          }),
          { orders: 0, revenue: 0, signups: 0 },
        );

        return {
          orderCount: totals.orderCount,
          totalOrders: totals.totalOrders,
          revenue: totals.revenue,
          copiesSold: copiesSold?.value ?? 0,
          waitlistCount: waitlistCount.value,
          waitlistConverted: waitlistConverted.value,
          customerCount: customerCount.value,
          reviewCount: reviewCount.value,
          paymentBreakdown: Object.fromEntries(
            paymentRows.map((row) => [row.status, row.value]),
          ),
          waitlistByCategory: Object.fromEntries(
            categoryRows.map((row) => [row.category, row.value]),
          ),
          range: {
            days,
            current,
            previous: {
              orders: previousOrders.orders,
              revenue: previousOrders.revenue,
              signups: previousSignups.value,
            },
          },
          timeline,
          recentOrders,
          topBooks,
        };
      },
      { isolationLevel: 'repeatable read', accessMode: 'read only' },
    );

    return NextResponse.json({ success: true, data: result });
  },
  true,
);
