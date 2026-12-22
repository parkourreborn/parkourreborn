import { NextResponse } from 'next/server';
import { cdnCache } from '@/lib/server/cache-headers';
import { loadTechs } from '@/lib/server/reborn-ai-data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json((await loadTechs()).data, { headers: cdnCache(300) });
  } catch {
    return NextResponse.json({ error: 'Tech list unavailable' }, { status: 500 });
  }
}
