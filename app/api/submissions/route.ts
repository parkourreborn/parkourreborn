import { after, NextRequest } from 'next/server';
import { clientKey } from '@/lib/server/rate-limit';
import { submissionRoute } from '@/lib/server/submission-route';
import { createSubmission, listMine, SubmissionError, submissionSchema, sweepSubmissions } from '@/lib/server/submissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const maxBody = 32 * 1024;

export async function GET(request: NextRequest) {
  return submissionRoute(request, async (session) => ({ submissions: await listMine(session.uid) }));
}

export async function POST(request: NextRequest) {
  return submissionRoute(request, async (session) => {
    if (Number(request.headers.get('content-length') ?? 0) > maxBody) throw new SubmissionError('That is too long.', 413);
    const body = await request.text();
    if (body.length > maxBody) throw new SubmissionError('That is too long.', 413);

    let json: unknown;
    try {
      json = JSON.parse(body);
    } catch {
      throw new SubmissionError('Bad request.', 400);
    }
    const input = submissionSchema.safeParse(json);
    if (!input.success) throw new SubmissionError('Check the fields and try again.', 400);

    after(() => sweepSubmissions());
    return createSubmission(session, clientKey(request.headers), input.data);
  });
}
