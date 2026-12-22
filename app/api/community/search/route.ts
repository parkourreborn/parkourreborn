import { NextResponse } from 'next/server';
import { cdnCache } from '@/lib/server/cache-headers';
import { loadCommunityResources } from '@/lib/server/reborn-ai-data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json((await loadCommunityResources()).data, { headers: cdnCache(300) });
  } catch {
    return NextResponse.json({ error: 'Community search unavailable' }, { status: 500 });
  }
}
