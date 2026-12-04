import { NextResponse } from 'next/server';
import { z } from 'zod';
import { withApi } from '@/app/lib/api/handler';
import { validAdminOrigin } from '@/app/lib/auth/session';
import { feedbackSubmissionSchema, submitFeedback } from '@/app/lib/feedback/service';

const THANKS = 'Thank you! Your review has been received and will appear after a quick check.';

function clientIp(request: Request) {
  return request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
}

export const POST = withApi('/api/feedback', async (request) => {
  if (!validAdminOrigin(request))
    return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  const parsed = feedbackSubmissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? 'Check your review and try again.', errors: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  const result = await submitFeedback(parsed.data, clientIp(request));
  if (result === 'rate_limited')
    return NextResponse.json(
      { success: false, message: "You've sent a review very recently. Please wait a few minutes and try again." },
      { status: 429 },
    );
  // Bots caught by the honeypot get the same answer as everyone else.
  return NextResponse.json({ success: true, message: THANKS });
});
