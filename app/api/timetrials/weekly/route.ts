import { NextResponse } from 'next/server';
import { cdnCache } from '@/lib/server/cache-headers';
import { loadWeeklyRaces } from '@/lib/server/races';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json((await loadWeeklyRaces()).data, { headers: cdnCache(1800) });
  } catch {
    return NextResponse.json({ error: 'Weekly races unavailable' }, { status: 502 });
  }
}
