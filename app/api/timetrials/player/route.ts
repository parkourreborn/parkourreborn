import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, clientKey } from '@/lib/server/rate-limit';
import { findPlayer, wasans } from '@/lib/server/wasans';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const windows = [
  { seconds: 60, max: 12 },
  { seconds: 3600, max: 60 },
];

const headers = { 'cache-control': 'no-store' };

export async function GET(request: NextRequest) {
  const name = (request.nextUrl.searchParams.get('name') ?? '').trim();
  if (!name || name.length > 64) return NextResponse.json({ error: 'Type your Wasans name first.' }, { status: 400, headers });

  const rate = await checkRateLimit(`timetrials:player:${clientKey(request.headers)}`, windows);
  if (!rate.ok) return NextResponse.json({ error: 'Slow down a bit.' }, { status: 429, headers: { ...headers, 'retry-after': String(rate.retryAfter) } });

  try {
    const found = await findPlayer(name);
    if (!found) return NextResponse.json({ error: `Nobody on Wasans is called "${name}". Check the spelling.` }, { status: 404, headers });

    const pbs = (await wasans.player(found.uuid)).data.player?.pbs ?? [];
    return NextResponse.json({
      name: found.name,
      times: Object.fromEntries(pbs.map((pb) => [pb.trial_name, pb.time])),
    }, { headers });
  } catch {
    return NextResponse.json({ error: 'Wasans is unavailable right now.' }, { status: 502, headers });
  }
}
