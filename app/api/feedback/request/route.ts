import { NextResponse } from 'next/server';
import { withApi } from '@/app/lib/api/handler';
import { validAdminOrigin } from '@/app/lib/auth/session';
import { feedbackRequestSchema, requestFeedbackLink } from '@/app/lib/feedback/service';

export const POST = withApi('/api/feedback/request', async (request) => {
  // Sends email, so only accept requests from this site's own pages.
  if (!validAdminOrigin(request))
    return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  const parsed = feedbackRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: false, message: 'Enter a valid email address.' }, { status: 400 });
  const result = await requestFeedbackLink(parsed.data.email);
  if (result === 'unconfigured')
    return NextResponse.json({ success: false, message: 'Feedback is not available right now.' }, { status: 503 });
  if (result === 'failed')
    return NextResponse.json({ success: false, message: 'Unable to send the email. Please try again.' }, { status: 502 });
  // Same answer whether or not the address has bought the book.
  return NextResponse.json({
    success: true,
    message: 'If this email has a paid order, a feedback link is on its way. Check your inbox (and spam) in a minute.',
  });
});
