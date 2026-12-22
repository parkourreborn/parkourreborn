import { after } from 'next/server';
import { countView } from '@/lib/server/page-views';

export const runtime = 'nodejs';

// Called by middleware.ts with the path of the opened page. It needs no login:
// calling it does no more than opening the page does.
export async function POST(request: Request) {
  const path = Number(request.headers.get('content-length')) <= 100 ? await request.text() : '';
  after(() => countView(path));
  return new Response(null, { status: 204 });
}
