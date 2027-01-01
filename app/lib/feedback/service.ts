import { and, desc, eq, gt, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/app/lib/db';
import { customers, feedback, orders } from '@/app/lib/db/schema';
import { log, logError } from '@/app/lib/logger';

/** One review per email every 10 minutes, and at most 5 reviews an hour from one network address. */
const EMAIL_COOLDOWN_MS = 10 * 60_000;
const IP_WINDOW_MS = 60 * 60_000;
const IP_LIMIT = 5;

export const feedbackSubmissionSchema = z.object({
  rating: z.number().int().min(1, 'Choose a star rating.').max(5),
  comment: z.string().trim().min(10, 'Please write at least 10 characters.').max(1000),
  displayName: z.string().trim().min(1, 'Add the name to show with your review.').max(80),
  email: z
    .union([z.literal(''), z.string().trim().toLowerCase().email('Enter a valid email, or leave it blank.').max(255)])
    .optional()
    .transform((value) => value || null),
  /** Honeypot: hidden from people, filled in by bots. */
  website: z.string().max(200).optional(),
});

export type FeedbackSubmission = z.infer<typeof feedbackSubmissionSchema>;
export type SubmitResult = 'saved' | 'ignored' | 'rate_limited';

// In memory: the app runs as a single replica, and admin approval is the real gate.
const recentByIp = new Map<string, number[]>();
function overIpLimit(ip: string, now: number) {
  const recent = (recentByIp.get(ip) ?? []).filter((time) => now - time < IP_WINDOW_MS);
  if (recentByIp.size > 10_000) recentByIp.clear();
  recentByIp.set(ip, recent);
  if (recent.length >= IP_LIMIT) return true;
  recent.push(now);
  return false;
}

/** For tests. */
export function resetFeedbackRateLimit() {
  recentByIp.clear();
}

/**
 * Saves a review as pending. Anyone may submit; an admin approves before it is
 * shown. If the email matches a customer with a paid order, the review is
 * linked to them and shown as "Verified buyer" once approved.
 */
export async function submitFeedback(input: FeedbackSubmission, ip: string): Promise<SubmitResult> {
  if (input.website) return 'ignored';
  const now = Date.now();
  if (overIpLimit(ip, now)) return 'rate_limited';
  if (input.email) {
    const [recent] = await db
      .select({ id: feedback.id })
      .from(feedback)
      .where(and(eq(feedback.email, input.email), gt(feedback.createdAt, new Date(now - EMAIL_COOLDOWN_MS))))
      .limit(1);
    if (recent) return 'rate_limited';
  }
  const [buyer] = input.email
    ? await db
        .select({ id: customers.id })
        .from(customers)
        .where(
          and(
            sql`lower(${customers.email}) = ${input.email}`,
            sql`exists (select 1 from ${orders} where ${orders.customerId} = ${customers.id} and ${orders.paymentStatus} = 'succeeded')`,
          ),
        )
        .limit(1)
    : [];
  await db.insert(feedback).values({
    customerId: buyer?.id ?? null,
    email: input.email,
    rating: input.rating,
    comment: input.comment,
    displayName: input.displayName,
  });
  log('info', 'feedback.submitted');
  return 'saved';
}

/** Approved reviews for the landing page; empty if they can't be read. */
export async function listApprovedFeedback(limit = 6) {
  try {
    return await db
      .select({
        id: feedback.id,
        rating: feedback.rating,
        comment: feedback.comment,
        displayName: feedback.displayName,
        verified: sql<boolean>`${feedback.customerId} is not null`,
        createdAt: feedback.createdAt,
      })
      .from(feedback)
      .where(eq(feedback.status, 'approved'))
      .orderBy(desc(feedback.reviewedAt), desc(feedback.createdAt))
      .limit(limit);
  } catch (error) {
    logError('feedback.approved_list_failed', error);
    return [];
  }
}

/** Average rating and count of approved feedback, for search-result star ratings. */
export async function approvedRatingSummary() {
  try {
    const [row] = await db
      .select({ count: sql<number>`count(*)::int`, average: sql<number | null>`round(avg(${feedback.rating})::numeric, 1)::float` })
      .from(feedback)
      .where(eq(feedback.status, 'approved'));
    return row && row.count > 0 && row.average !== null ? { count: row.count, average: row.average } : null;
  } catch (error) {
    logError('feedback.rating_summary_failed', error);
    return null;
  }
}
