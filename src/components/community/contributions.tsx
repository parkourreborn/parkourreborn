'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { DragEvent, SyntheticEvent } from 'react';
import { CloudUpload, FileText, MessageCircle } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { MapCanvas } from '@/components/community/mapview';
import { Notice } from '@/components/ui/notice';
import { images } from '@/lib/assets';
import type { GuessrConfig, GuessrMap, MapPoint } from '@/lib/guessr';
import { extensionOf, MB, uploadRules } from '@/lib/submissions';
import type { MySubmission, SubmissionKind } from '@/lib/submissions';

const kinds: { id: SubmissionKind; label: string; image: string; drop: string }[] = [
  { id: 'tech', label: 'Tech', image: images.backgrounds.tools.techlist, drop: 'Add a clip' },
  { id: 'gif', label: 'GIF', image: images.backgrounds.community.search, drop: 'Add a GIF' },
  { id: 'file', label: 'File', image: images.backgrounds.links.wiki, drop: 'Add a file' },
  { id: 'link', label: 'Link', image: images.backgrounds.links.discord, drop: '' },
  { id: 'guessr', label: 'Guessr Spot', image: images.backgrounds.games.parkourguessr, drop: 'Add a screenshot' },
];

const labels = Object.fromEntries(kinds.map((kind) => [kind.id, kind.label]));
const statuses = { uploading: 'Uploading', waiting: 'In review', accepted: 'Accepted', declined: 'Declined' };
const date = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' });

const blank = {
  title: '',
  note: '',
  techKind: 'tech',
  aliases: '',
  steps: '',
  url: '',
  description: '',
  mode: 'classic',
  difficulty: 'normal',
};

const split = (value: string) => value.split(',').map((part) => part.trim()).filter(Boolean);

async function api<T>(path: string, method = 'GET', body?: object): Promise<T> {
  const response = await fetch(`/api/submissions${path}`, { method, body: body && JSON.stringify(body) });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || 'Something went wrong. Try again.');
  return data as T;
}

// Screenshots become WebP here, at most 2560 px wide.
async function toWebp(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2560 / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.88));
  if (blob?.type !== 'image/webp') throw new Error('This browser can’t convert the picture.');
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.webp`, { type: 'image/webp' });
}

const put = (url: string, file: File, type: string, onProgress: (percent: number) => void) => new Promise<void>((resolve, reject) => {
  const request = new XMLHttpRequest();
  request.open('PUT', url);
  request.setRequestHeader('Content-Type', type);
  request.upload.onprogress = (event) => event.lengthComputable && onProgress(Math.round((event.loaded / event.total) * 100));
  request.onerror = () => reject(new Error('The upload stopped. Try again.'));
  request.onload = () => (request.status < 300 ? resolve() : reject(new Error('The upload failed. Try again.')));
  request.send(file);
});

export default function Contributions() {
  const { user, loading, busy, error: loginError, login } = useAuth();
  const [kind, setKind] = useState<SubmissionKind>('tech');
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [over, setOver] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [map, setMap] = useState<GuessrMap | null>(null);
  const [point, setPoint] = useState<MapPoint | null>(null);
  const [mine, setMine] = useState<MySubmission[]>([]);
  const [sending, setSending] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const rule = uploadRules[kind];
  const accept = kind === 'guessr' ? 'image/png,image/jpeg,image/webp' : Object.keys(rule?.types ?? {}).map((type) => `.${type}`).join(',');
  const drop = kinds.find((item) => item.id === kind)?.drop;
  const uid = user?.uid;

  const refresh = () => api<{ submissions: MySubmission[] }>('').then((data) => setMine(data.submissions));

  useEffect(() => {
    if (!uid) return;
    refresh().catch(() => setError('Could not load your submissions.'));
  }, [uid]);

  useEffect(() => {
    if (kind !== 'guessr' || map) return;
    fetch('/api/guessr/config')
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((config: GuessrConfig) => setMap(config.map))
      .catch(() => setError('Could not load the map.'));
  }, [kind, map]);

  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  const set = (name: keyof typeof blank) => (event: { target: { value: string } }) => setForm((value) => ({ ...value, [name]: event.target.value }));

  const clearFile = () => {
    setFile(null);
    setPreview('');
  };

  const pick = (next: SubmissionKind) => {
    setKind(next);
    clearFile();
    setError('');
    setSent(false);
  };

  const choose = async (next: File | undefined) => {
    if (!next || !rule) return;
    setError('');
    setSent(false);
    try {
      const ready = kind === 'guessr' ? await toWebp(next).catch(() => { throw new Error('That picture could not be read.'); }) : next;
      if (!rule.types[extensionOf(ready.name)]) throw new Error(`Use ${Object.keys(rule.types).join(', ')}.`);
      if (ready.size > rule.maxBytes) throw new Error(`The file can be up to ${rule.maxBytes / MB} MB.`);
      setFile(ready);
      setPreview(kind === 'file' ? '' : URL.createObjectURL(ready));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'That file can’t be used.');
    }
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    if (!sending) void choose(event.dataTransfer.files[0]);
  };

  const data = () => {
    if (kind === 'tech') return { kind: form.techKind, aliases: split(form.aliases), steps: split(form.steps), tutorialUrl: form.url.trim() };
    if (kind === 'file') return { description: form.description };
    if (kind === 'link') return { url: form.url.trim(), description: form.description };
    if (kind === 'guessr') return { mode: form.mode, difficulty: form.difficulty, mapVersionId: map?.id, coordinates: point };
    return {};
  };

  const submit = async (event: SyntheticEvent) => {
    event.preventDefault();
    if (sending) return;
    setSent(false);
    if (rule && !rule.optional && !file) return setError('Add a file first.');
    if (kind === 'guessr' && !point) return setError('Click the map where the picture was taken.');
    if (!allowed) return setError('Confirm that you can share this.');

    setError('');
    setSending('Sending');
    let started = '';
    try {
      const type = file && rule ? rule.types[extensionOf(file.name)] : '';
      const { id, uploadUrl } = await api<{ id: string; uploadUrl: string | null }>('', 'POST', {
        kind,
        title: form.title,
        note: form.note,
        allowed,
        data: data(),
        upload: file && { fileName: file.name.slice(-255), contentType: type, bytes: file.size },
      });
      if (file && uploadUrl) {
        started = id;
        await put(uploadUrl, file, type, (percent) => setSending(`Uploading ${percent}%`));
        setSending('Checking');
        await api(`/${id}`, 'POST');
      }
      setForm(blank);
      clearFile();
      setPoint(null);
      setAllowed(false);
      setSent(true);
      await refresh().catch(() => undefined);
    } catch (cause) {
      if (started) void api(`/${started}`, 'DELETE').catch(() => undefined);
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Try again.');
    } finally {
      setSending('');
    }
  };

  const withdraw = async (id: string) => {
    setError('');
    try {
      await api(`/${id}`, 'DELETE');
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Try again.');
    }
  };

  return (
    <div className="xp-page">
      <div className="kind-tiles" role="group" aria-label="What are you sending?">
        {kinds.map((item) => (
          <button className={`feature-nav__item kind-tile ${item.id === kind ? 'is-on' : ''}`} type="button" key={item.id} aria-pressed={item.id === kind} disabled={Boolean(sending)} onClick={() => pick(item.id)}>
            <span className="feature-nav__image" style={{ backgroundImage: `url(${item.image})` }} />
            <span className="feature-nav__shade" />
            <span className="feature-nav__content"><strong>{item.label}</strong></span>
          </button>
        ))}
      </div>

      {loading || !user ? (
        <section className="xp-panel contribute-login">
          {loginError ? <Notice tone="error">{loginError}</Notice> : null}
          <button className="account-btn account-btn--go account-btn--wide" type="button" disabled={loading || busy} onClick={login}>
            <MessageCircle aria-hidden="true" />
            Log in with Discord to send
          </button>
        </section>
      ) : (
        <form className="xp-layout contribute" onSubmit={submit}>
          <section className="xp-panel">
            <label className="xp-field"><span>Name</span><input value={form.title} maxLength={80} required onChange={set('title')} /></label>
            {kind === 'tech' ? (
              <>
                <label className="xp-field"><span>Type</span><select value={form.techKind} onChange={set('techKind')}><option value="basic">Basic</option><option value="tech">Tech</option><option value="concept">Concept</option></select></label>
                <label className="xp-field"><span>Steps, with commas</span><input value={form.steps} maxLength={1500} onChange={set('steps')} /></label>
                <label className="xp-field"><span>Other names, with commas</span><input value={form.aliases} maxLength={600} onChange={set('aliases')} /></label>
                <label className="xp-field"><span>Tutorial link (optional)</span><input type="url" pattern="https://.+" title="A link that starts with https://" value={form.url} maxLength={500} onChange={set('url')} /></label>
              </>
            ) : null}
            {kind === 'link' ? <label className="xp-field"><span>Link</span><input type="url" pattern="https://.+" title="A link that starts with https://" placeholder="https://" value={form.url} maxLength={500} required onChange={set('url')} /></label> : null}
            {kind === 'link' || kind === 'file' ? <label className="xp-field"><span>Description</span><textarea value={form.description} maxLength={300} onChange={set('description')} /></label> : null}
            {kind === 'guessr' ? (
              <div className="xp-fields">
                <label className="xp-field"><span>Mode</span><select value={form.mode} onChange={set('mode')}><option value="classic">Classic</option><option value="graffiti">Graffiti</option></select></label>
                <label className="xp-field"><span>Difficulty</span><select value={form.difficulty} onChange={set('difficulty')}><option value="normal">Normal</option><option value="hard">Hard</option></select></label>
              </div>
            ) : null}
            <label className="xp-field"><span>Note for reviewers (optional)</span><textarea value={form.note} maxLength={500} onChange={set('note')} /></label>
          </section>

          <section className="xp-panel">
            {rule ? (
              <label
                className={`dropzone ${over ? 'is-over' : ''} ${preview ? 'has-preview' : ''}`}
                onDragOver={(event) => { event.preventDefault(); setOver(true); }}
                onDragLeave={() => setOver(false)}
                onDrop={onDrop}
              >
                <input
                  className="sr-only"
                  type="file"
                  accept={accept}
                  disabled={Boolean(sending)}
                  onChange={(event) => {
                    void choose(event.target.files?.[0]);
                    event.target.value = '';
                  }}
                />
                {preview && file?.type.startsWith('video/') ? <video src={preview} autoPlay loop muted playsInline /> : null}
                {preview && !file?.type.startsWith('video/') ? <Image src={preview} alt="" fill unoptimized /> : null}
                <span>
                  {file ? <FileText aria-hidden="true" /> : <CloudUpload aria-hidden="true" />}
                  <strong>{file ? file.name : `${drop}${rule.optional ? ' (optional)' : ''}`}</strong>
                  <small>{file ? `${(file.size / MB).toFixed(1)} MB` : kind === 'guessr' ? 'png, jpg, webp' : `${Object.keys(rule.types).join(', ')}, up to ${rule.maxBytes / MB} MB`}</small>
                </span>
              </label>
            ) : null}
            {kind === 'guessr' && map ? (
              <div className="xp-field">
                <span>Click where you took it</span>
                <MapCanvas className="contribute-map" image={map.url} width={map.width} height={map.height} padding={0} value={point} valueLabel="Where the picture was taken" inputLabel="Map. Drag to pan and click where the picture was taken." onChange={setPoint} />
              </div>
            ) : null}
            <button className={`xp-toggle ${allowed ? 'is-on' : ''}`} type="button" aria-pressed={allowed} onClick={() => setAllowed(!allowed)}>
              <span />
              I made this or I’m allowed to share it
            </button>
            <button className="account-btn account-btn--go account-btn--wide" type="submit" disabled={Boolean(sending)}>{sending || 'Send for review'}</button>
          </section>
        </form>
      )}

      {error ? <Notice tone="error">{error}</Notice> : null}
      {sent ? <div role="status"><Notice tone="info">Sent for review. Thanks!</Notice></div> : null}

      {user && mine.length ? (
        <section className="tt-panel">
          <div className="tt-table">
            <div className="tt-row tt-row--head"><span>Type</span><span>Your submissions</span><span>Sent</span><span>Status</span></div>
            {mine.map((item) => (
              <div className="tt-row contribute-row" key={item.id}>
                <span data-label="Type">{labels[item.kind]}</span>
                <strong data-label="Name">{item.title}</strong>
                <span data-label="Sent">{date.format(new Date(item.createdAt))}</span>
                <span data-label="Status">
                  <span className="contribute-status">
                    <b className={`is-${item.status}`}>{statuses[item.status]}</b>
                    {item.reviewNote ? <small>{item.reviewNote}</small> : null}
                    {item.status === 'waiting' ? <button className="account-text-btn" type="button" aria-label={`Withdraw ${item.title}`} onClick={() => withdraw(item.id)}>Withdraw</button> : null}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
