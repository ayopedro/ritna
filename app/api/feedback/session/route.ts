import { NextResponse } from 'next/server';
import { z } from 'zod';
import { withApi } from '@/app/lib/api/handler';
import { getFeedbackSession } from '@/app/lib/feedback/service';

export const POST = withApi('/api/feedback/session', async (request) => {
  const parsed = z.object({ token: z.string() }).safeParse(await request.json().catch(() => null));
  const session = parsed.success ? await getFeedbackSession(parsed.data.token) : null;
  if (!session)
    return NextResponse.json(
      { success: false, message: 'This feedback link has expired or has already been used. Request a new one below.' },
      { status: 400 },
    );
  return NextResponse.json({ success: true, data: session });
});
