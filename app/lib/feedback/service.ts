import { and, desc, eq, gt, lt, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/app/lib/db';
import { customers, feedback, feedbackTokens, orders } from '@/app/lib/db/schema';
import { adminOrigin, hashToken, newToken, validToken } from '@/app/lib/auth/session';
import { RESEND_EMAIL_URL } from '@/app/lib/constants';
import { FEEDBACK_LINK_DAYS, buildFeedbackLinkEmail } from '@/app/lib/email/feedback-link';
import { log } from '@/app/lib/logger';

const REQUEST_COOLDOWN_MS = 60_000;

export const feedbackRequestSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
});

export const feedbackSubmissionSchema = z.object({
  token: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10, 'Please write at least 10 characters.').max(1000),
  displayName: z.string().trim().min(1, 'Add the name to show with your feedback.').max(80),
});

export type FeedbackRequestResult = 'sent' | 'skipped' | 'unconfigured' | 'failed';

/** "Ada Obi" -> "Ada O." so public feedback never shows a full surname by default. */
export function defaultDisplayName(firstName: string, lastName: string) {
  const initial = lastName.trim().charAt(0);
  return initial ? `${firstName.trim()} ${initial.toUpperCase()}.` : firstName.trim();
}

/**
 * Emails a one-time feedback link when the address belongs to a customer with a
 * paid order. Callers must respond identically whatever this returns, so the
 * form can't be used to discover who has bought the book.
 */
export async function requestFeedbackLink(email: string): Promise<FeedbackRequestResult> {
  const from = process.env.ORDER_EMAIL_FROM;
  if (!process.env.RESEND_API_KEY || !from) return 'unconfigured';
  const [buyer] = await db
    .select({ id: customers.id, firstName: customers.firstName, email: customers.email })
    .from(customers)
    .where(
      and(
        eq(customers.email, email),
        sql`exists (select 1 from ${orders} where ${orders.customerId} = ${customers.id} and ${orders.paymentStatus} = 'succeeded')`,
      ),
    )
    .limit(1);
  if (!buyer) return 'skipped';

  const token = newToken();
  const tokenHash = hashToken(token);
  const now = new Date();
  // One live link per buyer, and at most one email a minute.
  const issued = await db.transaction(async (tx) => {
    const [recent] = await tx
      .select({ tokenHash: feedbackTokens.tokenHash })
      .from(feedbackTokens)
      .where(
        and(
          eq(feedbackTokens.customerId, buyer.id),
          gt(feedbackTokens.createdAt, new Date(now.getTime() - REQUEST_COOLDOWN_MS)),
        ),
      )
      .limit(1);
    if (recent) return false;
    await tx.delete(feedbackTokens).where(eq(feedbackTokens.customerId, buyer.id));
    await tx.delete(feedbackTokens).where(lt(feedbackTokens.expiresAt, now));
    await tx.insert(feedbackTokens).values({
      tokenHash,
      customerId: buyer.id,
      createdAt: now,
      expiresAt: new Date(now.getTime() + FEEDBACK_LINK_DAYS * 86_400_000),
    });
    return true;
  });
  if (!issued) return 'skipped';

  // Fragment keeps the secret out of HTTP request lines and access logs.
  const url = `${adminOrigin()}/feedback#token=${token}`;
  try {
    const response = await fetch(RESEND_EMAIL_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(
        buildFeedbackLinkEmail({
          url,
          from,
          to: buyer.email,
          firstName: buyer.firstName,
          replyTo: process.env.ORDER_SUPPORT_EMAIL,
        }),
      ),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error('Feedback email was not accepted.');
  } catch {
    await db.delete(feedbackTokens).where(eq(feedbackTokens.tokenHash, tokenHash));
    return 'failed';
  }
  log('info', 'feedback.link_sent');
  return 'sent';
}

async function buyerForToken(token: string) {
  if (!validToken(token)) return null;
  const [row] = await db
    .select({ customerId: customers.id, firstName: customers.firstName, lastName: customers.lastName })
    .from(feedbackTokens)
    .innerJoin(customers, eq(feedbackTokens.customerId, customers.id))
    .where(and(eq(feedbackTokens.tokenHash, hashToken(token)), gt(feedbackTokens.expiresAt, new Date())))
    .limit(1);
  return row ?? null;
}

/** What the feedback form needs to open: the buyer's name and any earlier feedback. */
export async function getFeedbackSession(token: string) {
  const buyer = await buyerForToken(token);
  if (!buyer) return null;
  const [existing] = await db
    .select({
      rating: feedback.rating,
      comment: feedback.comment,
      displayName: feedback.displayName,
      status: feedback.status,
    })
    .from(feedback)
    .where(eq(feedback.customerId, buyer.customerId))
    .limit(1);
  return {
    firstName: buyer.firstName,
    suggestedName: defaultDisplayName(buyer.firstName, buyer.lastName),
    existing: existing ?? null,
  };
}

/** Saves feedback and spends the link. Editing earlier feedback sends it back for approval. */
export async function submitFeedback(input: z.infer<typeof feedbackSubmissionSchema>) {
  const buyer = await buyerForToken(input.token);
  if (!buyer) return false;
  const now = new Date();
  const saved = await db.transaction(async (tx) => {
    const [spent] = await tx
      .delete(feedbackTokens)
      .where(eq(feedbackTokens.tokenHash, hashToken(input.token)))
      .returning({ tokenHash: feedbackTokens.tokenHash });
    // A concurrent submission already spent this link.
    if (!spent) return false;
    await tx
      .insert(feedback)
      .values({
        customerId: buyer.customerId,
        rating: input.rating,
        comment: input.comment,
        displayName: input.displayName,
      })
      .onConflictDoUpdate({
        target: feedback.customerId,
        set: {
          rating: input.rating,
          comment: input.comment,
          displayName: input.displayName,
          status: 'pending',
          reviewedAt: null,
          updatedAt: now,
        },
      });
    return true;
  });
  if (saved) log('info', 'feedback.submitted');
  return saved;
}

/** Approved buyer feedback for the landing page; empty if it can't be read. */
export async function listApprovedFeedback(limit = 6) {
  try {
    return await db
      .select({
        id: feedback.id,
        rating: feedback.rating,
        comment: feedback.comment,
        displayName: feedback.displayName,
        createdAt: feedback.createdAt,
      })
      .from(feedback)
      .where(eq(feedback.status, 'approved'))
      .orderBy(desc(feedback.reviewedAt), desc(feedback.createdAt))
      .limit(limit);
  } catch {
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
  } catch {
    return null;
  }
}
