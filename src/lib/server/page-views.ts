import 'server-only';

import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/server/firebase-admin';
import { hubSections } from '@/lib/site-nav';

const pages = new Set([
  '/',
  '/games/parkourguessr/play',
  '/terms',
  '/privacy',
  ...hubSections.flatMap((section) => section.items.map((item) => item.href)),
]);

// The dev site shares this database, so its visits go to a field of their own.
const field = process.env.VERCEL_ENV === 'production' ? 'views' : 'preview';
const waitMs = 10_000;
const waiting = new Map<string, number>();
let saving: Promise<void> | null = null;

// One write for everything that came in during the wait, so a flood of visits
// can't use up the database's daily writes.
async function save() {
  await new Promise((resolve) => setTimeout(resolve, waitMs));
  const counts = Object.fromEntries([...waiting].map(([page, count]) => [page, FieldValue.increment(count)]));
  waiting.clear();
  saving = null;
  const day = new Date().toISOString().slice(0, 10);
  await getAdminDb().collection('pageViews').doc(day).set({ day, [field]: counts }, { merge: true });
}

// Adds one to the page's total for the day. Nothing about the visitor is kept.
export async function countView(path: string) {
  const page = path.replace(/(.)\/$/, '$1');
  if (!pages.has(page)) return;
  waiting.set(page, (waiting.get(page) ?? 0) + 1);
  saving ??= save();
  await saving.catch((error) => console.error('Page views were not saved', error));
}
