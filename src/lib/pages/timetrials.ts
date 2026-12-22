import { cleanPathPart } from '@/lib/url';

export type TimeTrial = {
  name: string;
  bronzeTime: string;
  silverTime: string;
  goldTime: string;
  platinumTime: string;
  videoURL: string;
  videoURL2: string;
  difficulty: string;
  district: string;
  sorting: number;
  // Gone from the game: listed last and left out of the score.
  removed: boolean;
};

export type WeeklyRace = {
  title: string;
  district: string;
  difficulty: string;
  qualify: number | null;
  reward: number | null;
  image: string;
};

export type LeaderboardRow = {
  id: string;
  rank: number;
  name: string;
  avatar: string;
  detail: string;
  value: string;
};

export type Leaderboard = {
  detail: string;
  value: string;
  rows: LeaderboardRow[];
};

export type ProfileTimes = {
  name: string;
  times: Record<string, number>;
};

export type WorldRecord = {
  trialName: string;
  playerName: string;
  time: number;
  submissionUuid: string;
  playerScore: number | null;
};

type WrItem = {
  trial_name?: string;
  player_name?: string;
  time?: number;
  submission_uuid?: string;
  player_score?: number;
};

type WrResponse = {
  data?: WrItem[];
  counted?: number;
};

export const weeklyRacesUrl = 'https://parkourreborn.wiki/wiki/Races#Weekly_Races';

export const playerUrl = (id: string) => `https://wasans.tully.sh/players/${encodeURIComponent(id)}`;

export const trialKey = (name: string) => name.trim().toLowerCase();

export const wrVideoURL = (submissionUuid: string) => {
  const id = cleanPathPart(submissionUuid);
  return id ? `https://assets.wasans.tully.sh/scores/${id}.mp4` : '';
};

export async function fetchTimeTrials(): Promise<TimeTrial[]> {
  const response = await fetch('/api/timetrials');
  if (!response.ok) throw new Error('Time trials API failed');

  const data = await response.json() as TimeTrial[];
  return Array.isArray(data) ? data : [];
}

export async function fetchWeeklyRaces(): Promise<WeeklyRace[]> {
  const response = await fetch('/api/timetrials/weekly');
  if (!response.ok) throw new Error('Weekly races API failed');

  const data = await response.json() as WeeklyRace[];
  return Array.isArray(data) ? data : [];
}

// board: "overall", "combo:mag" or "trial:Crystal".
export async function fetchLeaderboard(board: string): Promise<Leaderboard> {
  const response = await fetch(`/api/timetrials/leaderboard?board=${encodeURIComponent(board)}`);
  if (!response.ok) throw new Error('Leaderboard API failed');
  return await response.json() as Leaderboard;
}

export async function fetchProfileTimes(name: string): Promise<ProfileTimes> {
  const response = await fetch(`/api/timetrials/player?name=${encodeURIComponent(name)}`);
  const data = await response.json().catch(() => ({})) as ProfileTimes & { error?: string };
  if (!response.ok) throw new Error(data.error || 'Wasans is unavailable right now.');
  return data;
}

export async function fetchWorldRecords(): Promise<{ records: Record<string, WorldRecord>; counted: number }> {
  const response = await fetch('/api/wrs');
  if (!response.ok) throw new Error('WR API failed');

  const data = await response.json() as WrResponse;
  const records: Record<string, WorldRecord> = {};

  for (const item of data.data ?? []) {
    if (!item.trial_name || typeof item.time !== 'number') continue;

    records[trialKey(item.trial_name)] = {
      trialName: item.trial_name,
      playerName: item.player_name ?? 'Unknown',
      time: item.time,
      submissionUuid: item.submission_uuid ?? '',
      playerScore: typeof item.player_score === 'number' ? item.player_score : null,
    };
  }

  return { records, counted: data.counted ?? Object.keys(records).length };
}
