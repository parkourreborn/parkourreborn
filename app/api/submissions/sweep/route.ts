import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { recountSubmissions, sweepSubmissions } from '@/lib/server/submissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Called by the daily cleanup job. It needs no key: it only removes what has
// already expired, at most once every 10 minutes.
export async function POST() {
  const limit = await checkRateLimit('submissions-sweep', [{ seconds: 600, max: 1 }]);
  if (!limit.ok) return NextResponse.json({ error: 'Try again later.' }, { status: 429 });

  try {
    const removed = await sweepSubmissions(200);
    await recountSubmissions();
    return NextResponse.json({ removed });
  } catch (error) {
    console.error('Submission sweep failed', error);
    return NextResponse.json({ error: 'Sweep failed.' }, { status: 500 });
  }
}
