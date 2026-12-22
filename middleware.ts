import { NextResponse, userAgent } from 'next/server';
import type { NextFetchEvent, NextRequest } from 'next/server';

// Counts page visits. This stays middleware.ts instead of Next's newer proxy.ts:
// middleware runs close to the visitor, while a proxy runs in one region and
// made every page about 0.1 s slower in Europe.
export function middleware(request: NextRequest, event: NextFetchEvent) {
  if (request.method === 'GET' && !userAgent(request).isBot) {
    const url = new URL('/api/views', request.nextUrl.origin);
    event.waitUntil(fetch(url, { method: 'POST', body: request.nextUrl.pathname }).catch(() => {}));
  }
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
