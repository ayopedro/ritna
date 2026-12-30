import { eq, sum } from 'drizzle-orm';
import { db } from '@/app/lib/db';
import { orderItems, orders } from '@/app/lib/db/schema';
import { logError } from '@/app/lib/logger';

/** Below this many paid copies the public figure is hidden. */
export const COPIES_SOLD_MINIMUM = 50;

/**
 * Rounds a sales count down to a friendly milestone (50, 100, 250, 500, 1,000,
 * 2,500, …) for an "x+ copies sold" label. Returns null under the minimum.
 */
export function copiesSoldMilestone(copies: number): number | null {
  if (!Number.isFinite(copies) || copies < COPIES_SOLD_MINIMUM) return null;
  let best = COPIES_SOLD_MINIMUM;
  for (let magnitude = 10; magnitude <= copies; magnitude *= 10)
    for (const factor of [1, 2.5, 5]) {
      const milestone = factor * magnitude;
      if (milestone >= COPIES_SOLD_MINIMUM && milestone <= copies) best = Math.max(best, milestone);
    }
  return best;
}

/** Copies in paid orders, as an "x+" milestone (or null while below the minimum). */
export async function getCopiesSoldMilestone() {
  try {
    const [row] = await db
      .select({ copies: sum(orderItems.quantity).mapWith(Number) })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(eq(orders.paymentStatus, 'succeeded'));
    return copiesSoldMilestone(row?.copies ?? 0);
  } catch (error) {
    // The landing page must render even if the count can't be read.
    logError('landing.copies_sold_failed', error);
    return null;
  }
}
