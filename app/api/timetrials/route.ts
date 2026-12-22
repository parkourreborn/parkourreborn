import { NextResponse } from 'next/server';
import { cdnCache } from '@/lib/server/cache-headers';
import { loadTimeTrials } from '@/lib/server/reborn-ai-data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json((await loadTimeTrials()).data, { headers: cdnCache(300) });
  } catch {
    return NextResponse.json({ error: 'Time trials unavailable' }, { status: 500 });
  }
}
