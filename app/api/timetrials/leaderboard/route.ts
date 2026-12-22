import { NextRequest, NextResponse } from 'next/server';
import { cdnCache } from '@/lib/server/cache-headers';
import { wasans } from '@/lib/server/wasans';
import type { WasansFace } from '@/lib/server/wasans';
import { formatTime } from '@/lib/pages/time';
import type { Leaderboard } from '@/lib/pages/timetrials';
import { comboCategories, formatWasansScore, isWasansTrial, tierForScore } from '@/lib/wasans-data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const size = 100;

const face = ({ discord_id: id, discord_avatar: avatar }: WasansFace) => (
  /^\d+$/.test(id ?? '') && /^\w+$/.test(avatar ?? '') ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.webp?size=64` : ''
);
const day = (seconds?: number | null) => (seconds ? new Date(seconds * 1000).toISOString().slice(0, 10) : '');

async function load(board: string): Promise<Leaderboard | null> {
  if (board === 'overall') {
    const { data } = await wasans.overall(size);
    return {
      detail: 'Tier',
      value: 'Score',
      rows: data.map((row, index) => ({
        id: row.player_uuid, rank: index + 1, name: row.player_name, avatar: face(row),
        detail: tierForScore(row.overall_score).name, value: formatWasansScore(row.overall_score),
      })),
    };
  }

  const [kind, name] = board.split(':');
  const category = comboCategories.find((id) => kind === 'combo' && id === name);
  if (category) {
    const { data } = await wasans.comboLeaderboard(category, size);
    return {
      detail: 'Set on',
      value: 'Combo',
      // Wasans also lists everyone without a combo, at the end.
      rows: data.results.filter((row) => row.combo_count).map((row, index) => ({
        id: row.player_uuid, rank: row.rank ?? index + 1, name: row.player_name, avatar: face(row),
        detail: day(row.date), value: row.combo_count.toLocaleString('en-US'),
      })),
    };
  }

  if (kind === 'trial' && isWasansTrial(name)) {
    const { data } = await wasans.trialLeaderboard(name, size);
    return {
      detail: 'Score',
      value: 'Time',
      rows: data.results.map((row) => ({
        id: row.player_uuid, rank: row.rank, name: row.player_name, avatar: face(row),
        detail: formatWasansScore(row.score ?? null), value: formatTime(row.time),
      })),
    };
  }

  return null;
}

export async function GET(request: NextRequest) {
  try {
    const board = await load(request.nextUrl.searchParams.get('board') ?? 'overall');
    if (!board) return NextResponse.json({ error: 'No such leaderboard' }, { status: 400 });
    return NextResponse.json(board, { headers: cdnCache(60) });
  } catch {
    return NextResponse.json({ error: 'Leaderboard unavailable' }, { status: 502 });
  }
}
