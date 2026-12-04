import { NextResponse } from 'next/server';
import { z } from 'zod';
import { withApi } from '@/app/lib/api/handler';
import { validAdminOrigin } from '@/app/lib/auth/session';
import { feedbackSubmissionSchema, submitFeedback } from '@/app/lib/feedback/service';

export const POST = withApi('/api/feedback', async (request) => {
  if (!validAdminOrigin(request))
    return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  const parsed = feedbackSubmissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: z.prettifyError(parsed.error), errors: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  if (!(await submitFeedback(parsed.data)))
    return NextResponse.json(
      { success: false, message: 'This feedback link has expired or has already been used. Request a new one below.' },
      { status: 400 },
    );
  return NextResponse.json({ success: true, message: 'Thank you! Your feedback has been received.' });
});
