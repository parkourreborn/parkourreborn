import 'server-only';

import type { WeeklyRace } from '@/lib/pages/timetrials';
import { swrCache } from '@/lib/server/swr';

// This week's races from the wiki's Races page. Anyone can edit the wiki, so
// everything is cut down to plain text, numbers and known image addresses.

const api = 'https://parkourreborn.wiki/w/api.php';
const imageBase = 'https://static.wikitide.net/parkourrebornwiki/';
const freshSeconds = 30 * 60;
const maxRaces = 12;
const cache = swrCache<WeeklyRace[]>({ freshMs: freshSeconds * 1000, maxStaleMs: 3 * 24 * 60 * 60_000, maxEntries: 1 });

type WikiPage = {
  title: string;
  revisions?: { slots?: { main?: { content?: string } } }[];
  imageinfo?: { url?: string; thumburl?: string }[];
};

async function query(params: Record<string, string>) {
  const search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...params });
  const response = await fetch(`${api}?${search}`, {
    headers: { 'user-agent': 'hub-sync/1.0' },
    signal: AbortSignal.timeout(8000),
    next: { revalidate: freshSeconds },
  });
  if (!response.ok) throw new Error(`wiki responded ${response.status}`);
  const body = await response.json() as { query?: { pages?: WikiPage[] } };
  return body.query?.pages ?? [];
}

// Splits "a|b [[c|d]]|e" at the bars that aren't inside a link or template.
function splitFields(body: string) {
  const fields = [''];
  let depth = 0;
  for (let at = 0; at < body.length; at += 1) {
    const pair = body.slice(at, at + 2);
    if (pair === '{{' || pair === '[[' || pair === '}}' || pair === ']]') {
      depth += pair === '{{' || pair === '[[' ? 1 : -1;
      fields[fields.length - 1] += pair;
      at += 1;
    } else if (body[at] === '|' && depth === 0) fields.push('');
    else fields[fields.length - 1] += body[at];
  }
  return fields;
}

function templates(source: string, name: string) {
  const text = source.replace(/<!--[\s\S]*?-->/g, '');
  const found: Record<string, string>[] = [];
  for (const match of text.matchAll(new RegExp(`\\{\\{\\s*${name}\\s*(?=\\||\\}\\})`, 'gi'))) {
    const from = match.index + match[0].length;
    let depth = 1;
    let at = from;
    while (at < text.length && depth > 0) {
      const pair = text.slice(at, at + 2);
      if (pair === '{{') depth += 1;
      if (pair === '}}') depth -= 1;
      at += pair === '{{' || pair === '}}' ? 2 : 1;
    }
    if (depth > 0) continue;
    found.push(Object.fromEntries(splitFields(text.slice(from, at - 2)).flatMap((field) => {
      const equals = field.indexOf('=');
      return equals < 0 ? [] : [[field.slice(0, equals).trim().toLowerCase(), field.slice(equals + 1).trim()]];
    })));
  }
  return found;
}

const plain = (value = '') => value
  .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
  .replace(/\{\{[^{}]*\}\}/g, '')
  .replace(/<[^>]*>/g, '')
  .replace(/'{2,}/g, '')
  .replace(/\s+/g, ' ')
  .trim()
  .slice(0, 80);

// "0:26:00 s" is minutes, seconds and hundredths.
function qualifySeconds(value = '') {
  const long = value.match(/(\d+):(\d{1,2})[:.](\d{1,3})/);
  const seconds = long ? Number(long[1]) * 60 + Number(`${long[2]}.${long[3]}`) : Number(value.match(/\d+(?:\.\d+)?/)?.[0] ?? NaN);
  return seconds > 0 ? seconds : null;
}

const fileTitle = (value = '') => {
  const name = plain(value).replace(/^(?:File|Image):/i, '').replace(/_/g, ' ').trim();
  return name && !/[|#<>[\]{}]/.test(name) ? `File:${name.charAt(0).toUpperCase()}${name.slice(1)}` : '';
};

async function imageUrls(titles: string[]) {
  if (!titles.length) return new Map<string, string>();
  const pages = await query({ titles: titles.join('|'), prop: 'imageinfo', iiprop: 'url', iiurlwidth: '640' });
  return new Map(pages.map((page) => {
    const url = page.imageinfo?.[0]?.thumburl ?? page.imageinfo?.[0]?.url ?? '';
    return [page.title, url.startsWith(imageBase) ? url : ''];
  }));
}

async function readRaces(): Promise<WeeklyRace[]> {
  const [page] = await query({ titles: 'Races', prop: 'revisions', rvprop: 'content', rvslots: 'main' });
  const source = page?.revisions?.[0]?.slots?.main?.content;
  if (!source) throw new Error('the wiki has no Races page');

  const entries = templates(source, 'Time[ _]Trial/Weekly').filter((entry) => plain(entry.title)).slice(0, maxRaces);
  const images = await imageUrls([...new Set(entries.map((entry) => fileTitle(entry.image)).filter(Boolean))]).catch(() => new Map<string, string>());
  return entries.map((entry) => ({
    title: plain(entry.title),
    district: plain(entry.desc).match(/\b(?:Downtown|Dirwik|Fragment|Stack)\b/)?.[0] ?? '',
    difficulty: plain(entry.difficulty),
    qualify: qualifySeconds(plain(entry.qualify)),
    reward: Number(plain(entry.reward).match(/\d+/)?.[0]) || null,
    image: images.get(fileTitle(entry.image)) ?? '',
  }));
}

export async function loadWeeklyRaces() {
  const { value, at } = await cache.get('races', readRaces);
  return { data: value, checkedAt: new Date(at).toISOString() };
}
