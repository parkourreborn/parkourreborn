import 'server-only';

import { NextRequest, NextResponse } from 'next/server';
import { GuessrMapError } from '@/lib/server/guessr';
import { checkMemoryLimit, clientKey } from '@/lib/server/rate-limit';
import { crossSite, readSession } from '@/lib/server/session';
import type { Session } from '@/lib/server/session';
import { SubmissionError } from '@/lib/server/submissions';

const noStore = { 'cache-control': 'no-store' };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: noStore });

export async function submissionRoute(request: NextRequest, action: (session: Session) => Promise<object>) {
  if (request.method !== 'GET' && crossSite(request)) return fail('Bad origin', 403);
  if (!checkMemoryLimit(`submissions:${clientKey(request.headers)}`, [{ seconds: 60, max: 40 }]).ok) return fail('Try again in a minute.', 429);

  const session = await readSession(request);
  if (!session) return fail('Log in again.', 401);

  try {
    return NextResponse.json(await action(session), { headers: noStore });
  } catch (error) {
    if (error instanceof SubmissionError) return fail(error.message, error.status);
    if (error instanceof GuessrMapError) return fail(error.message, 503);
    console.error('Submission request failed', error);
    return fail('Something went wrong. Try again.', 500);
  }
}
