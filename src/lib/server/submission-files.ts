import 'server-only';

import { AwsClient, AwsV4Signer } from 'aws4fetch';

// The private bucket for submissions. Its key opens nothing else.
const linkSeconds = 5 * 60;

function config() {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const bucket = process.env.R2_SUBMISSIONS_BUCKET?.trim();
  const accessKeyId = process.env.R2_SUBMISSIONS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SUBMISSIONS_SECRET_ACCESS_KEY?.trim();
  if (!accountId || !bucket || !accessKeyId || !secretAccessKey) return null;
  return { base: `https://${accountId}.r2.cloudflarestorage.com/${bucket}`, keys: { accessKeyId, secretAccessKey, service: 's3', region: 'auto' } };
}

export const uploadsReady = () => config() !== null;

function setup() {
  const value = config();
  if (!value) throw new Error('Submission storage is not set up');
  return value;
}

const request = (key: string, init: RequestInit) => {
  const { base, keys } = setup();
  return new AwsClient({ ...keys, retries: 2 }).fetch(`${base}/${key}`, { ...init, cache: 'no-store' });
};

// The type and exact size are part of the signature, so R2 refuses anything else.
export async function signUpload(key: string, bytes: number, contentType: string) {
  const { base, keys } = setup();
  const signed = await new AwsV4Signer({
    ...keys,
    method: 'PUT',
    url: `${base}/${key}?X-Amz-Expires=${linkSeconds}`,
    headers: { 'content-type': contentType, 'content-length': String(bytes) },
    signQuery: true,
    allHeaders: true,
  }).sign();
  return signed.url.toString();
}

export async function inspectFile(key: string) {
  const head = await request(key, { method: 'HEAD' });
  if (head.status === 404) return null;
  if (!head.ok) throw new Error(`Storage answered ${head.status}`);

  const part = await request(key, { headers: { range: 'bytes=0-31' } });
  if (!part.ok) throw new Error(`Storage answered ${part.status}`);
  return {
    bytes: Number(head.headers.get('content-length')),
    contentType: head.headers.get('content-type') ?? '',
    start: new Uint8Array(await part.arrayBuffer()).slice(0, 32),
  };
}

export async function deleteFile(key: string) {
  const response = await request(key, { method: 'DELETE' });
  if (!response.ok && response.status !== 404) throw new Error(`Storage answered ${response.status}`);
}

const text = (bytes: Uint8Array, from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));

export function matchesType(start: Uint8Array, contentType: string) {
  switch (contentType) {
    case 'image/gif': return /^GIF8[79]a$/.test(text(start, 0, 6));
    case 'image/webp': return text(start, 0, 4) === 'RIFF' && text(start, 8, 12) === 'WEBP';
    case 'video/mp4': return text(start, 4, 8) === 'ftyp';
    case 'video/webm': return text(start, 0, 4) === '\x1a\x45\xdf\xa3';
    case 'application/pdf': return text(start, 0, 5) === '%PDF-';
    case 'application/zip': return ['PK\x03\x04', 'PK\x05\x06'].includes(text(start, 0, 4));
    case 'text/plain': return start.length > 0 && !start.includes(0);
    default: return false;
  }
}
