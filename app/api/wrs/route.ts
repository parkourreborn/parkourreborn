import { NextResponse } from 'next/server';
import { cdnCache } from '@/lib/server/cache-headers';
import { loadWorldRecords } from '@/lib/server/reborn-ai-data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json((await loadWorldRecords()).data.raw, { headers: cdnCache(60) });
  } catch {
    return NextResponse.json({ results: [] }, { status: 502 });
  }
}
