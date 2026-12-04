import { count, desc, eq, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { withApi } from '@/app/lib/api/handler';
import { db } from '@/app/lib/db';
import { customers, feedback } from '@/app/lib/db/schema';

export const GET = withApi(
  '/api/admin/feedback',
  async (request) => {
    const status = z
      .enum(['pending', 'approved', 'hidden'])
      .catch('pending')
      .parse(new URL(request.url).searchParams.get('status') ?? 'pending');
    const [rows, counts] = [
      await db
        .select({
          id: feedback.id,
          rating: feedback.rating,
          comment: feedback.comment,
          displayName: feedback.displayName,
          status: feedback.status,
          createdAt: feedback.createdAt,
          updatedAt: feedback.updatedAt,
          email: feedback.email,
          verified: sql<boolean>`${feedback.customerId} is not null`,
          customerName: sql<string | null>`nullif(trim(concat_ws(' ', ${customers.firstName}, ${customers.lastName})), '')`,
        })
        .from(feedback)
        .leftJoin(customers, eq(feedback.customerId, customers.id))
        .where(eq(feedback.status, status))
        .orderBy(desc(feedback.updatedAt))
        .limit(100),
      await db.select({ status: feedback.status, value: count() }).from(feedback).groupBy(feedback.status),
    ];
    return NextResponse.json({
      success: true,
      data: { rows, counts: Object.fromEntries(counts.map((row) => [row.status, row.value])) },
    });
  },
  true,
);
