import { NextRequest } from 'next/server';
import { submissionRoute } from '@/lib/server/submission-route';
import { completeSubmission, withdrawSubmission } from '@/lib/server/submissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ id: string }> };

// The browser calls this when its upload to storage has finished.
export async function POST(request: NextRequest, { params }: Context) {
  const { id } = await params;
  return submissionRoute(request, async (session) => {
    await completeSubmission(session.uid, id);
    return { ok: true };
  });
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const { id } = await params;
  return submissionRoute(request, async (session) => {
    await withdrawSubmission(session.uid, id);
    return { ok: true };
  });
}
