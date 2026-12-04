import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { withApi } from '@/app/lib/api/handler';
import { db } from '@/app/lib/db';
import { feedback } from '@/app/lib/db/schema';

export const PATCH = withApi(
  '/api/admin/feedback/[feedbackId]',
  async (request, context: { params: Promise<{ feedbackId: string }> }) => {
    const { feedbackId } = await context.params;
    const parsed = z
      .object({ status: z.enum(['approved', 'hidden', 'pending']) })
      .strict()
      .safeParse(await request.json().catch(() => null));
    if (!z.uuid().safeParse(feedbackId).success || !parsed.success)
      return NextResponse.json({ success: false, message: 'Invalid feedback update.' }, { status: 400 });
    const now = new Date();
    const [row] = await db
      .update(feedback)
      .set({ status: parsed.data.status, reviewedAt: parsed.data.status === 'pending' ? null : now })
      .where(eq(feedback.id, feedbackId))
      .returning({ id: feedback.id, status: feedback.status });
    if (!row) return NextResponse.json({ success: false, message: 'Feedback not found.' }, { status: 404 });
    return NextResponse.json({ success: true, data: row });
  },
  true,
);
