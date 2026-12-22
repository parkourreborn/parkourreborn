// Wasans (wasans.tully.sh) trial constants, score formula and tiers, ported
// from github.com/parkourreborn/wasans (src/lib/trials.ts, calc-score.ts,
// tiers.ts). Scores here must match the site's, so these numbers are copied
// as they are there, not taken from our own Firestore medal times. The two can
// differ: Turbine's platinum is 18.5 in the game but still 21.5 on Wasans.
// Which trials are active comes live from Wasans (loadTimeTrials).

export const wasansTrials = [
  'Crystal', 'Genesis', 'Glass', 'Riser', 'Solar', 'Vestibule',
  'Cardinal', 'Celsius', 'Circulation', 'Flow', 'Martyr', 'Neon Bold', 'Sawdust',
  'Ascension', 'Concrete Canyon', 'Faith', 'Gale', 'Grip', 'Thread', 'Turbine', 'Needle',
  'Umbrel', 'Depot', 'Flame', 'Ironsing', 'Monoxide', 'Rust Belt', 'Wisp',
] as const;

export type WasansTrial = (typeof wasansTrials)[number];

// Used only while Wasans can't be reached.
export const removedTrials: readonly string[] = ['Circulation', 'Gale', 'Grip', 'Needle', 'Umbrel'];

export const wasansPlatinum: Record<WasansTrial, number> = {
  Crystal: 10.5, Genesis: 12.5, Glass: 12.5, Riser: 10.75, Solar: 18, Vestibule: 10.5,
  Cardinal: 20, Celsius: 12, Circulation: 14, Flow: 16.5, Martyr: 12.5, 'Neon Bold': 25, Sawdust: 16.5,
  Ascension: 12, 'Concrete Canyon': 32.5, Faith: 15, Gale: 8.25, Grip: 17, Thread: 14, Turbine: 21.5, Needle: 13,
  Umbrel: 23, Depot: 19.5, Flame: 13.5, Ironsing: 17.5, Monoxide: 14.5, 'Rust Belt': 18.5, Wisp: 13,
};

export const wasansBronze: Record<WasansTrial, number> = {
  Crystal: 25, Genesis: 70, Glass: 30, Riser: 25, Solar: 40, Vestibule: 24,
  Cardinal: 250, Celsius: 25, Circulation: 35, Flow: 32, Martyr: 35, 'Neon Bold': 40, Sawdust: 40,
  Ascension: 25, 'Concrete Canyon': 90, Faith: 30, Gale: 15, Grip: 35, Thread: 25, Turbine: 32, Needle: 30,
  Umbrel: 35, Depot: 50, Flame: 30, Ironsing: 29, Monoxide: 27, 'Rust Belt': 35, Wisp: 22,
};

// The game's own medal times for trials that have no Firestore doc. A doc
// always wins, so a trial can be dropped from here once it has one.
export const newTrials: Partial<Record<WasansTrial, { district: string; difficulty: string; bronze: number; silver: number; gold: number; platinum: number; sorting: number }>> = {
  Cardinal: { district: 'Dirwik', difficulty: 'Advanced', bronze: 250, silver: 70, gold: 30, platinum: 20, sorting: 6.5 },
  'Concrete Canyon': { district: 'Fragment', difficulty: 'Extreme', bronze: 90, silver: 60, gold: 45, platinum: 32.5, sorting: 13.5 },
  Turbine: { district: 'Fragment', difficulty: 'Advanced', bronze: 32, silver: 28.5, gold: 24, platinum: 18.5, sorting: 17.5 },
  Needle: { district: 'Fragment', difficulty: 'Tough', bronze: 30, silver: 20, gold: 16, platinum: 13, sorting: 16.5 },
};

export const comboCategories = ['gearless', 'yank', 'swing', 'mag', 'bounce'] as const;
export type ComboCategory = (typeof comboCategories)[number];

// The names Wasans shows; its "mag" board is called Launch.
export const comboLabels: Record<ComboCategory, string> = {
  gearless: 'Gearless', yank: 'Yank', swing: 'Swing', mag: 'Launch', bounce: 'Bounce',
};

export function isWasansTrial(name: string): name is WasansTrial {
  return (wasansTrials as readonly string[]).includes(name);
}

// A trial's score for one run, the same way Wasans works it out:
// slower than bronze is 0, between bronze and platinum climbs to 0.3, and
// from platinum to the world record it climbs to 1.
export function wasansScore(trial: WasansTrial, time: number, worldRecord: number) {
  if (!(time > 0) || !(worldRecord > 0)) return null;
  const bronze = wasansBronze[trial];
  const platinum = wasansPlatinum[trial];
  if (time <= worldRecord) return 1;
  if (time > bronze) return 0;
  if (time > platinum) return 0.3 * ((bronze - time) / (bronze - platinum));
  return 0.3 + 0.7 * (((worldRecord / time) ** 3 - (worldRecord / platinum) ** 3) / (1 - (worldRecord / platinum) ** 3));
}

// A player's overall score. Wasans divides by its own count of trials, not by
// the active ones: a removed trial still counts for 7 days and a new one only
// starts counting after 7. A trial without a record adds nothing.
export function averageScore(scores: (number | null)[], countedTrials: number) {
  return scores.reduce<number>((total, score) => total + (score ?? 0), 0) / Math.max(countedTrials, 1);
}

export function formatWasansScore(score: number | null) {
  return score === null ? 'N/A' : score.toFixed(3);
}

// The time a run needs for a given trial score, found by bisection on the
// formula above so it always agrees with wasansScore.
export function timeForScore(trial: WasansTrial, score: number, worldRecord: number) {
  if (!(score > 0) || score > 1 || !(worldRecord > 0)) return null;
  if (score === 1) return worldRecord;
  let fast = worldRecord;
  let slow = wasansBronze[trial];
  for (let step = 0; step < 60; step += 1) {
    const mid = (fast + slow) / 2;
    if ((wasansScore(trial, mid, worldRecord) ?? 0) >= score) fast = mid;
    else slow = mid;
  }
  return fast;
}

export const wasansTiers = [
  { name: 'Unranked', min: 0 },
  { name: 'Platinum', min: 0.3 },
  { name: 'Diamond', min: 0.4 },
  { name: 'Master III', min: 0.5 },
  { name: 'Master II', min: 0.6 },
  { name: 'Master I', min: 0.7 },
  { name: 'Elite', min: 0.8 },
  { name: 'Router', min: 0.9 },
] as const;

export function tierForScore(score: number) {
  let tier: (typeof wasansTiers)[number] = wasansTiers[0];
  for (const next of wasansTiers) {
    if (score >= next.min) tier = next;
    else break;
  }
  return tier;
}

export function nextTier(score: number) {
  const next = wasansTiers.find((tier) => tier.min > score);
  return next ? { name: next.name, min: next.min, needed: Number((next.min - score).toFixed(3)) } : null;
}
