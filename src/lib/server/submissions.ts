import 'server-only';

import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import type { DocumentReference, DocumentSnapshot, Transaction } from 'firebase-admin/firestore';
import { z } from 'zod';
import { getAdminDb } from '@/lib/server/firebase-admin';
import { getActiveGuessrMap, pointSchema, selectionSchema } from '@/lib/server/guessr';
import { checkRateLimit } from '@/lib/server/rate-limit';
import type { Session } from '@/lib/server/session';
import { deleteFile, inspectFile, matchesType, signUpload, uploadsReady } from '@/lib/server/submission-files';
import { extensionOf, MB, uploadRules } from '@/lib/submissions';
import type { MySubmission, SubmissionKind } from '@/lib/submissions';

export class SubmissionError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

const minute = 60 * 1000;
const day = 24 * 60 * minute;
// Longer than an upload link works, so nothing can arrive after the file was
// deleted and stopped counting toward the limits.
const uploadTime = 15 * minute;
const waitTime = 30 * day;

const perPerson = { count: 5, bytes: 60 * MB };
const everyone = { count: 300, bytes: 2048 * MB };
const perDay = { person: 10, address: 30 };

const open = ['uploading', 'waiting'];

/* ---------- What people send ---------- */

// No control characters or ones that flip the reading direction, so names and
// addresses always look like what they are.
const hidden = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g;
const lines = (max: number) => z.string().max(max * 2).transform((value) => value.replace(hidden, '').trim()).pipe(z.string().max(max));
const line = (max: number) => lines(max).transform((value) => value.replace(/\s+/g, ' '));
const filled = (max: number) => line(max).pipe(z.string().min(1));
const url = line(500).pipe(z.url({ protocol: /^https$/, hostname: z.regexes.domain }));

const shared = { title: filled(80), note: lines(500), allowed: z.literal(true) };
const upload = z.strictObject({
  fileName: z.string().min(1).max(255),
  contentType: z.string().max(100),
  bytes: z.number().int().positive(),
});

export const submissionSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    ...shared,
    kind: z.literal('tech'),
    data: z.strictObject({
      kind: z.enum(['tech', 'concept', 'basic']),
      aliases: z.array(filled(60)).max(10),
      steps: z.array(filled(120)).max(30),
      tutorialUrl: z.union([z.literal(''), url]),
    }),
    upload: upload.nullable(),
  }),
  z.strictObject({ ...shared, kind: z.literal('gif'), data: z.strictObject({}), upload }),
  z.strictObject({ ...shared, kind: z.literal('file'), data: z.strictObject({ description: lines(300) }), upload }),
  z.strictObject({ ...shared, kind: z.literal('link'), data: z.strictObject({ url, description: lines(300) }), upload: z.null() }),
  z.strictObject({ ...shared, kind: z.literal('guessr'), data: selectionSchema.extend({ coordinates: pointSchema }), upload }),
]);

type Input = z.infer<typeof submissionSchema>;

const cleanFileName = (name: string) => name.replace(hidden, '').replace(/[\\/:*?"<>|]/g, '_').slice(-120).trim() || 'file';

function uploadFor(id: string, kind: SubmissionKind, file: z.infer<typeof upload>) {
  const rule = uploadRules[kind];
  const extension = Object.keys(rule?.types ?? {}).find((name) => rule?.types[name] === file.contentType);
  if (!rule || !extension || extension !== extensionOf(file.fileName)) throw new SubmissionError('That file type is not allowed.', 400);
  if (file.bytes > rule.maxBytes) throw new SubmissionError(`The file can be up to ${rule.maxBytes / MB} MB.`, 413);
  return { key: `waiting/${id}.${extension}`, bytes: file.bytes, contentType: file.contentType, fileName: cleanFileName(file.fileName) };
}

/* ---------- Limits ---------- */

const submissions = () => getAdminDb().collection('submissions');
const storageRef = () => getAdminDb().collection('submissionStats').doc('storage');
const total = (value: unknown) => (typeof value === 'number' && value > 0 ? value : 0);
const bytesOf = (doc: DocumentSnapshot) => total(doc.get('upload.bytes'));
const expired = (doc: DocumentSnapshot) => {
  const end = doc.get('expiresAt');
  return end instanceof Timestamp && end.toMillis() <= Date.now();
};

const openQuery = (uid: string) => submissions().where('uid', '==', uid).where('status', 'in', open);

function checkPerson(docs: DocumentSnapshot[], bytes: number) {
  const mine = docs.filter((doc) => !expired(doc));
  if (mine.length >= perPerson.count) throw new SubmissionError(`You can have ${perPerson.count} submissions in review at once.`, 429);
  if (mine.reduce((sum, doc) => sum + bytesOf(doc), bytes) > perPerson.bytes) throw new SubmissionError(`Your files in review can be up to ${perPerson.bytes / MB} MB together.`, 429);
}

function addToTotals(tx: Transaction, storage: DocumentSnapshot, count: number, bytes: number) {
  tx.set(storageRef(), {
    count: Math.max(0, total(storage.get('count')) + count),
    bytes: Math.max(0, total(storage.get('bytes')) + bytes),
  });
}

/* ---------- Sending ---------- */

export async function createSubmission(session: Session, address: string, input: Input) {
  const ref = submissions().doc();
  const file = input.upload ? uploadFor(ref.id, input.kind, input.upload) : null;
  if (file && !uploadsReady()) throw new SubmissionError('Uploads are not available right now.', 503);
  if (input.kind === 'guessr' && (await getActiveGuessrMap()).id !== input.data.mapVersionId) throw new SubmissionError('The map changed. Reload the page.', 409);

  const bytes = file?.bytes ?? 0;
  checkPerson((await openQuery(session.uid).get()).docs, bytes);

  const limits = await Promise.all([
    checkRateLimit(`submissions:${session.uid}`, [{ seconds: day / 1000, max: perDay.person }]),
    checkRateLimit(`submissions-address:${address}`, [{ seconds: day / 1000, max: perDay.address }]),
  ]);
  if (limits.some((limit) => !limit.ok)) throw new SubmissionError('That’s enough for today. Try again tomorrow.', 429);

  await getAdminDb().runTransaction(async (tx) => {
    const [mine, storage] = await Promise.all([tx.get(openQuery(session.uid)), tx.get(storageRef())]);
    checkPerson(mine.docs, bytes);
    if (total(storage.get('count')) >= everyone.count || total(storage.get('bytes')) + bytes > everyone.bytes) {
      throw new SubmissionError('The review list is full right now. Try again in a few days.', 503);
    }

    tx.create(ref, {
      kind: input.kind,
      status: file ? 'uploading' : 'waiting',
      uid: session.uid,
      discordId: session.discordId,
      displayName: session.name,
      title: input.title,
      note: input.note,
      data: input.data,
      upload: file,
      allowed: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      expiresAt: Timestamp.fromMillis(Date.now() + (file ? uploadTime : waitTime)),
      reviewedBy: null,
      reviewedAt: null,
      reviewNote: '',
      publishedTo: null,
    });
    addToTotals(tx, storage, 1, bytes);
  });

  return { id: ref.id, uploadUrl: file ? await signUpload(file.key, file.bytes, file.contentType) : null };
}

async function ownDoc(uid: string, id: string) {
  const doc = /^[A-Za-z0-9]{20}$/.test(id) ? await submissions().doc(id).get() : null;
  if (!doc?.exists || doc.get('uid') !== uid) throw new SubmissionError('Submission not found.', 404);
  return doc;
}

export async function completeSubmission(uid: string, id: string) {
  const doc = await ownDoc(uid, id);
  if (doc.get('status') !== 'uploading' || expired(doc)) throw new SubmissionError('This upload has ended. Send it again.', 409);

  const sent = doc.get('upload');
  const file = await inspectFile(sent.key);
  if (!file) throw new SubmissionError('The file did not arrive. Send it again.', 409);
  if (file.bytes !== sent.bytes || file.contentType !== sent.contentType || !matchesType(file.start, sent.contentType)) {
    await withdrawSubmission(uid, id);
    throw new SubmissionError('That file is not what its name says.', 422);
  }

  await getAdminDb().runTransaction(async (tx) => {
    const fresh = await tx.get(doc.ref);
    if (fresh.get('status') !== 'uploading' || expired(fresh)) throw new SubmissionError('This upload has ended. Send it again.', 409);
    tx.update(doc.ref, { status: 'waiting', updatedAt: FieldValue.serverTimestamp(), expiresAt: Timestamp.fromMillis(Date.now() + waitTime) });
  });
}

// Ends a submission. Its upload link may still work for a few minutes, so it
// keeps counting until then, and the sweep removes it with its file.
export async function withdrawSubmission(uid: string, id: string) {
  const doc = await ownDoc(uid, id);
  await getAdminDb().runTransaction(async (tx) => {
    const fresh = await tx.get(doc.ref);
    if (!open.includes(fresh.get('status'))) throw new SubmissionError('This was already reviewed.', 409);
    const created = fresh.get('createdAt').toMillis();
    tx.update(doc.ref, {
      status: 'uploading',
      updatedAt: FieldValue.serverTimestamp(),
      expiresAt: Timestamp.fromMillis(fresh.get('upload') ? Math.max(Date.now(), created + uploadTime) : Date.now()),
    });
  });
}

export async function listMine(uid: string): Promise<MySubmission[]> {
  const found = await submissions().where('uid', '==', uid).limit(200).get();
  return found.docs
    .filter((doc) => doc.get('status') !== 'uploading')
    .map((doc) => ({
      id: doc.id,
      kind: doc.get('kind'),
      title: doc.get('title'),
      status: doc.get('status'),
      reviewNote: doc.get('reviewNote') || '',
      createdAt: doc.get('createdAt').toDate().toISOString(),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/* ---------- Cleaning up ---------- */

// The file goes first. If that fails the document stays and still counts, and
// the next sweep tries again.
async function removeSubmission(ref: DocumentReference, key: unknown, force = false) {
  if (typeof key === 'string') await deleteFile(key);
  await getAdminDb().runTransaction(async (tx) => {
    const [doc, storage] = await Promise.all([tx.get(ref), tx.get(storageRef())]);
    if (!doc.exists || (!force && !expired(doc))) return;
    if (open.includes(doc.get('status'))) addToTotals(tx, storage, -1, -bytesOf(doc));
    tx.delete(ref);
  });
}

export async function sweepSubmissions(limit = 20) {
  const found = await submissions().where('expiresAt', '<=', Timestamp.now()).limit(limit).get();
  let removed = 0;
  for (const doc of found.docs) {
    try {
      await removeSubmission(doc.ref, doc.get('upload.key'));
      removed += 1;
    } catch (error) {
      console.error('Submission sweep failed', doc.id, error);
    }
  }
  return removed;
}

export async function recountSubmissions() {
  await getAdminDb().runTransaction(async (tx) => {
    const found = await tx.get(submissions().where('status', 'in', open));
    tx.set(storageRef(), { count: found.size, bytes: found.docs.reduce((sum, doc) => sum + bytesOf(doc), 0) });
  });
}

export async function deleteSubmissionsOf(uid: string) {
  const found = await submissions().where('uid', '==', uid).get();
  for (const doc of found.docs) await removeSubmission(doc.ref, doc.get('upload.key'), true);
}
