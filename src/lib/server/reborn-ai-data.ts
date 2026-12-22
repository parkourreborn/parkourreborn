import 'server-only';

import type { CommunityResource, CommunityResourceType } from '@/lib/pages/search';
import { endingChoices, parseEnding } from '@/lib/pages/techlist';
import type { Ending, MovementEntry, MovementKind } from '@/lib/pages/techlist';
import type { TimeTrial, WorldRecord } from '@/lib/pages/timetrials';
import { getAdminDb } from '@/lib/server/firebase-admin';
import { swrCache } from '@/lib/server/swr';
import { wasans, worldRecordsRaw } from '@/lib/server/wasans';
import { cleanUrl } from '@/lib/url';
import { isWasansTrial, newTrials, removedTrials, wasansTrials } from '@/lib/wasans-data';

type Loaded<T> = { data: T; checkedAt: string };

type MovementData = {
  Aliases?: unknown;
  Kind?: unknown;
  Steps?: unknown;
  Ending?: unknown;
  VideoUrl?: unknown;
  EndingVideos?: unknown;
  TutorialUrl?: unknown;
  active?: unknown;
};

type TrialData = {
  bronzeTime?: string | number;
  silverTime?: string | number;
  goldTime?: string | number;
  platinumTime?: string | number;
  videoURL?: string;
  videoURL2?: string;
  difficulty?: string;
  district?: string;
  sorting?: string | number;
};

type GifData = { link?: string; redirect?: string; active?: unknown };
type LinkData = { link?: string; description?: string; active?: unknown };
type FileData = { link?: string; description?: string; downloadable?: boolean; active?: unknown };

export type WrItem = {
  trial_name?: string;
  player_name?: string;
  time?: number;
  submission_uuid?: string;
  player_score?: number;
};

export type WrResponse = { data?: WrItem[]; counted?: number };

// Firestore lists change rarely: serve them from memory for 5 minutes, and
// keep serving the last good copy (while refreshing) for up to a day.
const cache = swrCache<unknown>({ freshMs: 5 * 60_000, maxStaleMs: 24 * 60 * 60_000, maxEntries: 20 });
const movementKinds = new Set<MovementKind>(['tech', 'concept', 'basic']);
const resourceOrder = { gif: 0, file: 1, link: 2 } satisfies Record<CommunityResourceType, number>;
const text = (value: unknown) => (value === undefined || value === null ? '' : String(value).trim());
const list = (value: unknown) => (Array.isArray(value) ? value.map(text).filter(Boolean) : []);

async function cached<T>(key: string, load: () => Promise<T>): Promise<Loaded<T>> {
  const { value, at } = await cache.get(key, load);
  return { data: value as T, checkedAt: new Date(at).toISOString() };
}

// Clips of the endings other than the usual one, which VideoUrl shows.
function endingVideos(value: unknown, ending?: Ending) {
  if (!ending || !value || typeof value !== 'object') return {};
  const clips = Object.fromEntries(endingChoices
    .filter((choice) => choice !== ending)
    .map((choice) => [choice, cleanUrl((value as Record<string, unknown>)[choice])])
    .filter(([, url]) => url));
  return Object.keys(clips).length ? { endingVideos: clips } : {};
}

function cleanMovement(id: string, data: MovementData): MovementEntry {
  const kind = text(data.Kind).toLowerCase() as MovementKind;
  const ending = parseEnding(text(data.Ending));
  return {
    name: id,
    kind: movementKinds.has(kind) ? kind : 'tech',
    aliases: list(data.Aliases),
    steps: list(data.Steps),
    ...(ending ? { ending } : {}),
    videoUrl: cleanUrl(data.VideoUrl),
    ...endingVideos(data.EndingVideos, ending),
    tutorialUrl: cleanUrl(data.TutorialUrl),
  };
}

export function loadTechs() {
  return cached('techs', async () => {
    const snapshot = await getAdminDb().collection('movement').get();
    return snapshot.docs
      .filter((doc) => doc.data().active !== false)
      .map((doc) => cleanMovement(doc.id, doc.data() as MovementData))
      .sort((a, b) => a.name.localeCompare(b.name));
  });
}

type TrialRow = { name: string; removed: boolean };

// Wasans says which trials the game has now. A removed trial stays on the list
// for as long as Wasans still counts it, which is while it still has a record.
function loadTrialList() {
  return cached<TrialRow[]>('trial-list', async () => {
    const [list, records] = await Promise.all([wasans.trials(), wasans.worldRecords()]);
    if (!list.data.length) throw new Error('wasans returned no trials');
    const counted = new Set(records.data.map((record) => record.trial_name));
    return list.data
      .map((trial) => ({ name: text(trial.name), removed: trial.status === 'removed' }))
      .filter((trial) => trial.name && (!trial.removed || counted.has(trial.name)));
  })
    .then(({ data }) => data)
    .catch(() => wasansTrials.filter((name) => !removedTrials.includes(name)).map((name) => ({ name, removed: false })));
}

function cleanTrial({ name, removed }: TrialRow, saved?: TrialData): TimeTrial {
  const fresh = isWasansTrial(name) ? newTrials[name] : undefined;
  const sorting = Number(saved?.sorting ?? fresh?.sorting ?? NaN);
  return {
    name,
    bronzeTime: text(saved?.bronzeTime) || text(fresh?.bronze),
    silverTime: text(saved?.silverTime) || text(fresh?.silver),
    goldTime: text(saved?.goldTime) || text(fresh?.gold),
    platinumTime: text(saved?.platinumTime) || text(fresh?.platinum),
    videoURL: cleanUrl(saved?.videoURL),
    videoURL2: cleanUrl(saved?.videoURL2),
    difficulty: text(saved?.difficulty) || fresh?.difficulty || 'Unknown',
    district: text(saved?.district) || fresh?.district || 'Unknown',
    sorting: Number.isFinite(sorting) ? sorting : 9999,
    removed,
  };
}

export async function loadTimeTrials(): Promise<Loaded<TimeTrial[]>> {
  const [saved, list] = await Promise.all([
    cached('trials', async () => {
      const snapshot = await getAdminDb().collection('timetrials').get();
      return new Map(snapshot.docs.map((doc) => [doc.id, doc.data() as TrialData]));
    }),
    loadTrialList(),
  ]);
  const data = list
    .map((row) => cleanTrial(row, saved.data.get(row.name)))
    .sort((a, b) => Number(a.removed) - Number(b.removed) || a.sorting - b.sorting || a.name.localeCompare(b.name));
  return { data, checkedAt: saved.checkedAt };
}

async function activeDocs<T>(name: string) {
  const snapshot = await getAdminDb().collection(name).get();
  return snapshot.docs
    .map((doc) => ({ id: doc.id, data: doc.data() as T & { active?: unknown } }))
    .filter((doc) => doc.data.active !== false);
}

function cleanResource(id: string, type: CommunityResourceType, data: GifData | LinkData | FileData): CommunityResource | null {
  const link = cleanUrl(data.link);
  if (!id || !link) return null;
  const resource: CommunityResource = { id: `${type}:${id}`, name: id, type, link };
  if (type === 'gif' && 'redirect' in data) {
    const redirect = cleanUrl(data.redirect);
    if (redirect) resource.redirect = redirect;
  }
  if ('description' in data && text(data.description)) resource.description = text(data.description);
  if (type === 'file' && 'downloadable' in data) resource.downloadable = data.downloadable === true;
  return resource;
}

export function loadCommunityResources() {
  return cached('community', async () => {
    const [gifs, files, links] = await Promise.all([
      activeDocs<GifData>('gifs'),
      activeDocs<FileData>('files'),
      activeDocs<LinkData>('links'),
    ]);
    return [
      ...gifs.map((doc) => cleanResource(doc.id, 'gif', doc.data)),
      ...files.map((doc) => cleanResource(doc.id, 'file', doc.data)),
      ...links.map((doc) => cleanResource(doc.id, 'link', doc.data)),
    ]
      .filter((item): item is CommunityResource => Boolean(item))
      .sort((a, b) => resourceOrder[a.type] - resourceOrder[b.type] || a.name.localeCompare(b.name));
  });
}

// Shares the Wasans client's cache with Reborn AI (see server/wasans.ts).
export async function loadWorldRecords() {
  const { raw, checkedAt } = await worldRecordsRaw();
  const records = ((raw as WrResponse).data ?? [])
    .filter((item): item is WrItem & { trial_name: string; time: number } => Boolean(item.trial_name) && typeof item.time === 'number')
    .map<WorldRecord>((item) => ({
      trialName: item.trial_name,
      playerName: item.player_name ?? 'Unknown',
      time: item.time,
      submissionUuid: item.submission_uuid ?? '',
      playerScore: typeof item.player_score === 'number' ? item.player_score : null,
    }));
  return { data: { raw: raw as WrResponse, records }, checkedAt };
}
