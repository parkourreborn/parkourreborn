'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Image from 'next/image';
import { VideoOff } from 'lucide-react';
import { CardSkeleton, ScreenReaderLoading, Skeleton } from '@/components/skeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HubDialog, HubDialogBody, HubDialogContent, HubDialogHeader } from '@/components/ui/hub-dialog';
import { Notice } from '@/components/ui/notice';
import { images } from '@/lib/assets';
import { fetchLeaderboard, fetchProfileTimes, fetchTimeTrials, fetchWeeklyRaces, fetchWorldRecords, playerUrl, trialKey, weeklyRacesUrl, wrVideoURL } from '@/lib/pages/timetrials';
import type { Leaderboard, LeaderboardRow, TimeTrial, WeeklyRace, WorldRecord } from '@/lib/pages/timetrials';
import { youtubeEmbedUrl } from '@/lib/pages/techlist';
import { cleanTimeInput, formatTime, parseTime } from '@/lib/pages/time';
import { averageScore, comboCategories, comboLabels, formatWasansScore, isWasansTrial, wasansBronze, wasansScore } from '@/lib/wasans-data';

type Tab = 'trials' | 'weekly' | 'leaderboard';
type VideoMode = 'plat1' | 'plat2' | 'wr';
type Pbs = Record<string, string>;

const saveKey = 'timetrialhub-pbs';
const medals = [
  [images.elements.timetrials.bronze, 'Bronze', 'bronzeTime'],
  [images.elements.timetrials.silver, 'Silver', 'silverTime'],
  [images.elements.timetrials.gold, 'Gold', 'goldTime'],
  [images.elements.timetrials.platinum, 'Plat', 'platinumTime'],
] as const;

// null = the trial is gone from the game, or Wasans doesn't score it yet.
function rowScore(trial: TimeTrial, wr: WorldRecord | undefined, value: string) {
  if (trial.removed || !wr || !isWasansTrial(trial.name)) return null;
  return wasansScore(trial.name, parseTime(value) ?? 0, wr.time) ?? 0;
}

function invalidTime(trial: TimeTrial, value: string) {
  if (!value) return false;
  const playerTime = parseTime(value);
  const bronzeTime = isWasansTrial(trial.name) ? wasansBronze[trial.name] : parseTime(trial.bronzeTime);
  if (playerTime === null) return true;
  if (playerTime === 0 || bronzeTime === null) return false;
  return playerTime > bronzeTime;
}

const isTimeCell = (target: EventTarget | null) => target instanceof HTMLElement && Boolean(target.closest('.tt-time'));

const rowSkeletons = Array.from({ length: 23 });

function EmbedVideo({ url }: { url: string }) {
  if (!url) return <Notice className="tt-empty" icon={VideoOff}>No video yet</Notice>;

  return (
    <iframe
      src={youtubeEmbedUrl(url) || url}
      title="Platinum route"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
    />
  );
}

function RecordVideo({ url }: { url: string }) {
  if (!url) return <Notice className="tt-empty" icon={VideoOff}>No WR video yet</Notice>;
  return <video src={url} controls playsInline />;
}

function TrialModal({ trial, wr, onClose }: { trial: TimeTrial; wr?: WorldRecord; onClose: () => void }) {
  const [mode, setMode] = useState<VideoMode>('plat1');
  const wrURL = wrVideoURL(wr?.submissionUuid ?? '');

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <HubDialog onOpenChange={(next) => {
      if (!next) onClose();
    }}>
      <HubDialogContent className="tt-trial-dialog" size="xl" banner={images.backgrounds.tools.timetrialhub} aria-label={`${trial.name} route videos`}>
        <HubDialogHeader title={trial.name} />

        <HubDialogBody>
          <div className="tt-meta">
            <span>{trial.district}</span>
            <span>{trial.difficulty}</span>
          </div>

          <div className="tt-tabs" role="tablist" aria-label="Route video">
            <Button className={mode === 'plat1' ? 'is-on' : ''} type="button" role="tab" aria-selected={mode === 'plat1'} onClick={() => setMode('plat1')}>
              Plat 1
            </Button>
            <Button className={mode === 'plat2' ? 'is-on' : ''} type="button" role="tab" aria-selected={mode === 'plat2'} onClick={() => setMode('plat2')}>
              Plat 2
            </Button>
            <Button className={mode === 'wr' ? 'is-on' : ''} type="button" role="tab" aria-selected={mode === 'wr'} onClick={() => setMode('wr')}>
              WR
            </Button>
          </div>

          {mode === 'plat1' ? (
            <div className="tt-video"><EmbedVideo url={trial.videoURL} /></div>
          ) : null}
          {mode === 'plat2' ? (
            <div className="tt-video"><EmbedVideo url={trial.videoURL2} /></div>
          ) : null}
          {mode === 'wr' ? (
            <div className="tt-video"><RecordVideo url={wrURL} /></div>
          ) : null}

          <footer className="tt-medals">
            {medals.map(([icon, label, key]) => (
              <Card className="tt-medal" key={label}>
                <span className="tt-medal__icon" style={{ backgroundImage: `url(${icon})` }} />
                <strong>{formatTime(trial[key])}</strong>
              </Card>
            ))}
            <Card className="tt-medal">
              <span className="tt-medal__icon" style={{ backgroundImage: `url(${images.elements.timetrials.worldrecord})` }} />
              <strong>{wr ? formatTime(wr.time) : 'N/A'}</strong>
            </Card>
          </footer>
        </HubDialogBody>
      </HubDialogContent>
    </HubDialog>
  );
}

function TrialRowsSkeleton() {
  return (
    <>
      {rowSkeletons.map((_, index) => (
        <div className="tt-row tt-row--skeleton" key={index} aria-hidden="true">
          <Skeleton className="tt-skeleton-cell tt-skeleton-cell--district" />
          <Skeleton className="tt-skeleton-cell tt-skeleton-cell--name" />
          <Skeleton className="tt-skeleton-cell tt-skeleton-cell--input" />
          <Skeleton className="tt-skeleton-cell tt-skeleton-cell--score" />
        </div>
      ))}
    </>
  );
}

function ProfileImport({ onTimes, onUndo }: { onTimes: (times: Record<string, number>) => void; onUndo: () => void }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [filled, setFilled] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !name.trim()) return;
    setBusy(true);
    setError('');
    setFilled('');

    try {
      const profile = await fetchProfileTimes(name.trim());
      if (Object.keys(profile.times).length) {
        onTimes(profile.times);
        setFilled(profile.name);
      } else setError(`${profile.name} has no times on Wasans yet.`);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Wasans is unavailable right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <form className="tt-import" onSubmit={submit}>
        <label className="xp-field">
          <span>Wasans name</span>
          <input value={name} maxLength={64} autoComplete="off" spellCheck={false} onChange={(event) => setName(event.target.value)} />
        </label>
        <Button className="account-btn account-btn--go" type="submit" disabled={busy || !name.trim()}>
          {busy ? 'Loading...' : 'Fill in times'}
        </Button>
      </form>
      <div className="tt-import__result" aria-live="polite">
        {error ? <Notice tone="error">{error}</Notice> : null}
        {filled ? (
          <Notice tone="info">
            Filled in the times of {filled}.{' '}
            <button className="tt-undo" type="button" onClick={() => {
              onUndo();
              setFilled('');
            }}>Undo</button>
          </Notice>
        ) : null}
      </div>
    </>
  );
}

function RaceCard({ race }: { race: WeeklyRace }) {
  const [broken, setBroken] = useState(false);
  const facts = [
    race.qualify ? `Qualify in ${formatTime(race.qualify)}` : '',
    race.reward ? `${race.reward} tokens` : '',
  ].filter(Boolean).join(' · ');

  return (
    <a className="search-card" href={weeklyRacesUrl} target="_blank" rel="noopener noreferrer">
      <span className="search-card__preview is-loaded">
        {race.image && !broken ? <Image src={race.image} alt="" fill unoptimized onError={() => setBroken(true)} /> : null}
      </span>
      <span className="search-card__body">
        <small>{[race.district, race.difficulty].filter(Boolean).join(' · ')}</small>
        <strong>{race.title}</strong>
        {facts ? <span>{facts}</span> : null}
      </span>
    </a>
  );
}

function WeeklyRaces() {
  const [races, setRaces] = useState<WeeklyRace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchWeeklyRaces()
      .then(setRaces)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && !races.length) {
    return (
      <Notice tone={error ? 'error' : 'empty'}>
        {error ? 'Weekly races are unavailable right now.' : 'No weekly races are listed right now.'}{' '}
        <a className="tt-undo" href={weeklyRacesUrl} target="_blank" rel="noopener noreferrer">Check the wiki</a>
      </Notice>
    );
  }

  return (
    <section className="search-results" aria-busy={loading}>
      {loading ? <ScreenReaderLoading>Loading weekly races...</ScreenReaderLoading> : null}
      {loading ? [0, 1, 2].map((index) => <CardSkeleton className="search-card" media key={index} />) : null}
      {races.map((race) => <RaceCard race={race} key={race.title} />)}
    </section>
  );
}

function PlayerFace({ row }: { row: LeaderboardRow }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="tt-face" aria-hidden="true">
      {row.avatar && !broken ? <Image src={row.avatar} alt="" width={36} height={36} unoptimized onError={() => setBroken(true)} /> : row.name.charAt(0)}
    </span>
  );
}

function Leaderboards() {
  const [trials, setTrials] = useState<string[]>([]);
  const [board, setBoard] = useState('overall');
  const [shown, setShown] = useState<{ board: string; data: Leaderboard | null } | null>(null);
  const loading = shown?.board !== board;
  const data = loading ? null : shown.data;

  useEffect(() => {
    fetchTimeTrials()
      .then((list) => setTrials(list.filter((trial) => !trial.removed).map((trial) => trial.name)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let current = true;
    fetchLeaderboard(board)
      .catch(() => null)
      .then((loaded) => {
        if (current) setShown({ board, data: loaded });
      });
    return () => {
      current = false;
    };
  }, [board]);

  return (
    <div className="tt-page">
      <label className="xp-field">
        <span>Board</span>
        <select value={board} onChange={(event) => setBoard(event.target.value)}>
          <option value="overall">Overall score</option>
          <optgroup label="Combos">
            {comboCategories.map((id) => <option value={`combo:${id}`} key={id}>{comboLabels[id]} combo</option>)}
          </optgroup>
          {trials.length ? (
            <optgroup label="Time trials">
              {trials.map((name) => <option value={`trial:${name}`} key={name}>{name}</option>)}
            </optgroup>
          ) : null}
        </select>
      </label>

      {!loading && !data ? <Notice tone="error">This leaderboard is unavailable right now.</Notice> : null}
      {data && !data.rows.length ? <Notice>Nobody is on this leaderboard yet.</Notice> : null}

      {loading || data?.rows.length ? (
        <section className="tt-panel" aria-busy={loading}>
          <div className="tt-table">
            {loading ? <ScreenReaderLoading>Loading leaderboard...</ScreenReaderLoading> : null}
            {loading ? <TrialRowsSkeleton /> : null}
            {data ? (
              <div className="tt-row tt-row--head tt-row--rank">
                <span>Rank</span>
                <span>Player</span>
                <span>{data.detail}</span>
                <span>{data.value}</span>
              </div>
            ) : null}
            {data?.rows.map((row) => (
              <a className="tt-row tt-row--rank" href={playerUrl(row.id)} target="_blank" rel="noopener noreferrer" key={row.id}>
                <span className="tt-score">{row.rank}</span>
                <span className="tt-player"><PlayerFace row={row} /><strong>{row.name}</strong></span>
                <span>{row.detail}</span>
                <span className="tt-score">{row.value}</span>
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function TrialTimes() {
  const [trials, setTrials] = useState<TimeTrial[]>([]);
  const [records, setRecords] = useState<Record<string, WorldRecord>>({});
  const [counted, setCounted] = useState(0);
  const [pbs, setPbs] = useState<Pbs>({});
  const [selected, setSelected] = useState<TimeTrial | null>(null);
  const [trialsLoading, setTrialsLoading] = useState(true);
  const [recordsLoading, setRecordsLoading] = useState(true);
  const [trialsError, setTrialsError] = useState('');
  const [recordsError, setRecordsError] = useState('');
  const [loaded, setLoaded] = useState(false);
  const rowPress = useRef<string | null>(null);
  const beforeImport = useRef<Pbs>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(saveKey);
      if (saved) setPbs(JSON.parse(saved) as Pbs);
    } catch {}

    setLoaded(true);
  }, []);

  useEffect(() => {
    fetchTimeTrials()
      .then(setTrials)
      .catch(() => setTrialsError('Time trials are unavailable right now.'))
      .finally(() => setTrialsLoading(false));

    fetchWorldRecords()
      .then((loaded) => {
        setRecords(loaded.records);
        setCounted(loaded.counted);
      })
      .catch(() => setRecordsError('World records are unavailable right now.'))
      .finally(() => setRecordsLoading(false));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(saveKey, JSON.stringify(pbs));
  }, [loaded, pbs]);

  const scores = useMemo(() => trials.map((trial) => rowScore(trial, records[trialKey(trial.name)], pbs[trial.name] ?? '')), [pbs, records, trials]);
  // Wasans keeps counting a removed trial for 7 days, we don't.
  const gone = trials.filter((trial) => trial.removed && records[trialKey(trial.name)]).length;
  const average = averageScore(scores, counted - gone);

  const setPb = (name: string, value: string) => setPbs((current) => ({...current, [name]: value}));
  const fillPbs = (times: Record<string, number>) => {
    beforeImport.current = pbs;
    setPbs(Object.fromEntries(Object.entries(times).map(([name, time]) => [name, formatTime(time)])));
  };
  const cleanPb = (name: string) => setPbs((current) => ({...current, [name]: cleanTimeInput(current[name] ?? '')}));

  return (
    <>
      <section className="tt-summary">
        <Card className="xp-result xp-result--big tt-average">
          <span>Average Wasans score</span>
          {recordsLoading ? <Skeleton className="tt-average-skeleton" /> : <strong>{formatWasansScore(recordsError ? null : average)}</strong>}
        </Card>
        <ProfileImport onTimes={fillPbs} onUndo={() => setPbs(beforeImport.current)} />
      </section>

      {recordsError ? <Notice tone="info">{recordsError}</Notice> : null}
      {trialsError ? <Notice tone="error">{trialsError}</Notice> : null}

      <section className="tt-panel" aria-busy={trialsLoading || recordsLoading}>
        <div className="tt-table">
          <div className="tt-row tt-row--head">
            <span>District</span>
            <span>Trial</span>
            <span>Your Time</span>
            <span>Score</span>
          </div>

          {trialsLoading ? <ScreenReaderLoading>Loading trials...</ScreenReaderLoading> : null}
          {recordsLoading ? <ScreenReaderLoading>Loading world records...</ScreenReaderLoading> : null}
          {trialsLoading ? <TrialRowsSkeleton /> : null}
          {!trialsLoading && !trials.length && !trialsError ? <Notice>No trials found yet.</Notice> : null}

          {trials.map((trial) => {
            const wr = records[trialKey(trial.name)];
            const value = pbs[trial.name] ?? '';
            const score = rowScore(trial, wr, value);
            const invalid = invalidTime(trial, value);
            const waitingForWr = recordsLoading && !wr && !trial.removed && (parseTime(value) ?? 0) > 0 && !invalid;
            const openRow = (event: React.MouseEvent<HTMLButtonElement>) => {
              if (isTimeCell(event.target)) return;
              // Enter/Space fire a click with detail 0 and no pointer press; only
              // pointer clicks must have started on this row (not in the time cell).
              const fromKeyboard = event.detail === 0;
              if (!fromKeyboard && rowPress.current !== trial.name) return;
              setSelected(trial);
            };

            return (
              <Button
                className="tt-row"
                type="button"
                key={trial.name}
                onPointerDown={(event) => {
                  rowPress.current = isTimeCell(event.target) ? null : trial.name;
                }}
                onClick={openRow}
              >
                <span data-label="District">{trial.district}{trial.removed ? ' · Removed' : ''}</span>
                <strong data-label="Trial">{trial.name}</strong>
                <label className="tt-time" data-label="Your Time" onClick={(event) => event.stopPropagation()}>
                  <input
                    value={value}
                    inputMode="decimal"
                    placeholder="0.000"
                    aria-label={`${trial.name} personal best`}
                    onChange={(event) => setPb(trial.name, event.target.value)}
                    onBlur={() => cleanPb(trial.name)}
                  />
                  {invalid ? <small>Invalid</small> : null}
                </label>
                <span className="tt-score" data-label="Score">{waitingForWr ? <Skeleton className="tt-score-skeleton" /> : formatWasansScore(score)}</span>
              </Button>
            );
          })}
        </div>
      </section>

      {selected ? <TrialModal trial={selected} wr={records[trialKey(selected.name)]} onClose={() => setSelected(null)} /> : null}
    </>
  );
}

const tabs: [Tab, string][] = [['trials', 'Time Trials'], ['weekly', 'Weekly Races'], ['leaderboard', 'Leaderboard']];

export default function TimeTrialHub() {
  const [tab, setTab] = useState<Tab>('trials');

  return (
    <div className="tt-page">
      <div className="tech-filters" role="tablist" aria-label="Time Trial Hub">
        {tabs.map(([id, label]) => (
          <Button className={tab === id ? 'is-on' : ''} type="button" role="tab" id={`tt-tab-${id}`} aria-controls={`tt-panel-${id}`} aria-selected={tab === id} key={id} onClick={() => setTab(id)}>
            {label}
          </Button>
        ))}
      </div>
      <div role="tabpanel" id="tt-panel-trials" aria-labelledby="tt-tab-trials" hidden={tab !== 'trials'}>
        <div className="tt-page"><TrialTimes /></div>
      </div>
      <div role="tabpanel" id="tt-panel-weekly" aria-labelledby="tt-tab-weekly" hidden={tab !== 'weekly'}>
        {tab === 'weekly' ? <WeeklyRaces /> : null}
      </div>
      <div role="tabpanel" id="tt-panel-leaderboard" aria-labelledby="tt-tab-leaderboard" hidden={tab !== 'leaderboard'}>
        {tab === 'leaderboard' ? <Leaderboards /> : null}
      </div>
    </div>
  );
}
