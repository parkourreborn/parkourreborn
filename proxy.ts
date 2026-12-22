import { NextResponse, userAgent } from 'next/server';
import type { NextFetchEvent, NextRequest } from 'next/server';
import { countView } from '@/lib/server/page-views';

export function proxy(request: NextRequest, event: NextFetchEvent) {
  if (request.method === 'GET' && !userAgent(request).isBot) event.waitUntil(countView(request.nextUrl.pathname));
  return NextResponse.next();
}

// Pages only: no API routes, files or pages the browser loads ahead of time.
export const config = {
  matcher: [
    {
      source: '/((?!api/|_next/|.*\\..*).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
        { type: 'header', key: 'sec-purpose', value: 'prefetch.*' },
      ],
    },
  ],
};
