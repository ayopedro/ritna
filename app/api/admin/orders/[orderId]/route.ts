import { and, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { withApi } from '@/app/lib/api/handler';
import { db } from '@/app/lib/db';
import { orders } from '@/app/lib/db/schema';

/**
 * Fulfilment: a paid, pending order can be marked delivered ("completed"), and a
 * delivered one moved back to pending to undo a mistaken click. Nothing else.
 */
export const PATCH = withApi(
  '/api/admin/orders/[orderId]',
  async (request, context: { params: Promise<{ orderId: string }> }) => {
    const { orderId } = await context.params;
    const parsed = z
      .object({ status: z.enum(['completed', 'pending']) })
      .strict()
      .safeParse(await request.json().catch(() => null));
    if (!z.uuid().safeParse(orderId).success || !parsed.success)
      return NextResponse.json({ success: false, message: 'Invalid order update.' }, { status: 400 });
    const next = parsed.data.status;
    const [order] = await db
      .update(orders)
      .set({ status: next, updatedAt: new Date() })
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.paymentStatus, 'succeeded'),
          eq(orders.status, next === 'completed' ? 'pending' : 'completed'),
        ),
      )
      .returning({ id: orders.id, status: orders.status });
    if (!order)
      return NextResponse.json(
        {
          success: false,
          message:
            next === 'completed'
              ? 'Only paid orders that are still pending can be marked delivered.'
              : 'Only delivered orders can be moved back to pending.',
        },
        { status: 409 },
      );
    return NextResponse.json({ success: true, data: order });
  },
  true,
);
