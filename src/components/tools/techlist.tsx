'use client';

import { type CSSProperties, type MouseEvent, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Info, ToggleLeft, ToggleRight } from 'lucide-react';
import { CardSkeleton, ScreenReaderLoading, Skeleton } from '@/components/skeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HubDialog, HubDialogBody, HubDialogContent, HubDialogHeader } from '@/components/ui/hub-dialog';
import { Notice } from '@/components/ui/notice';
import { images } from '@/lib/assets';
import {
  clipStill,
  endingChoices,
  endingLabels,
  fetchTechs,
  filterLabels,
  findStepEntry,
  kindLabels,
  parseStep,
  searchTechs,
  youtubeEmbedUrl,
} from '@/lib/pages/techlist';
import type { Ending, EndingChoice, MovementEntry, TechFilter } from '@/lib/pages/techlist';
import { useClip } from '@/lib/use-clip';
import { useInView } from '@/lib/use-progressive-list';

type Tab = 'overview' | 'tutorial';
type Tip = { text: string; x: number; y: number; arrow: number };

const filters: TechFilter[] = ['all', 'tech', 'concept', 'basic'];
const skeletons = Array.from({ length: 18 });

function Preview({ name, url }: { name: string; url: string }) {
  const { src, kind, copy, playGif } = useClip(url);
  const still = clipStill(url);
  const [loaded, setLoaded] = useState(false);
  if (kind === 'none') return null;

  return (
    <div className="tech-preview">
      {still ? <img src={still} alt="" /> : !loaded ? <Skeleton className="card-media-skeleton" /> : null}
      {kind === 'video'
        ? <video src={src} aria-label={`${name} preview`} autoPlay muted loop playsInline onLoadedData={() => setLoaded(true)} onError={() => copy ? playGif() : setLoaded(true)} />
        : <img src={src} alt={`${name} preview`} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} />}
    </div>
  );
}

// A card with a still plays its clip only while pointed at. Others load once on
// screen.
function CardPreview({ url, playing }: { url: string; playing: boolean }) {
  const { src, kind, copy, playGif } = useClip(url);
  const stillRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [wrapRef, inView] = useInView<HTMLSpanElement>();
  const [still, setStill] = useState(clipStill(url));
  const [loaded, setLoaded] = useState(false);
  const active = still ? playing : inView || loaded;

  // The still may have failed before React was listening.
  useEffect(() => {
    if (stillRef.current?.complete && !stillRef.current.naturalWidth) setStill('');
  }, []);

  useEffect(() => {
    if (kind !== 'video' || !videoRef.current) return;

    if (inView && loaded) {
      void videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [inView, kind, loaded]);

  if (kind === 'none') return null;

  return (
    <span className={`tech-card__preview${still || loaded ? ' is-loaded' : ''}`} ref={wrapRef}>
      {!still && !loaded ? <Skeleton className="card-media-skeleton" /> : null}
      {still ? <img src={still} alt="" loading="lazy" ref={stillRef} onError={() => setStill('')} /> : null}
      {active && kind === 'video' ? (
        <video ref={videoRef} src={src} muted loop playsInline preload="auto" onLoadedData={() => setLoaded(true)} onError={() => copy ? playGif() : setLoaded(true)} />
      ) : null}
      {active && kind === 'image' ? <img src={src} alt="" onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} /> : null}
    </span>
  );
}

function TechCard({ entry, title, onOpen }: { entry: MovementEntry; title: string; onOpen: () => void }) {
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // A short wait, so moving across the list does not start every clip.
  const play = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPlaying(true), 150);
  };
  const stop = () => {
    window.clearTimeout(timer.current);
    setPlaying(false);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <Button
      className="tech-card"
      type="button"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') play();
      }}
      onPointerLeave={stop}
      onFocus={(event) => {
        if (event.currentTarget.matches(':focus-visible')) play();
      }}
      onBlur={stop}
      onClick={() => {
        stop();
        onOpen();
      }}
    >
      <CardPreview url={entry.videoUrl} playing={playing} key={entry.videoUrl} />
      <span className="tech-card__body">
        <strong>{title}</strong>
      </span>
    </Button>
  );
}

function EndingStep({ ending, shown, entries, open, onOpen, onShow, onPick }: { ending: Ending; shown: EndingChoice; entries: MovementEntry[]; open: boolean; onOpen: (open: boolean) => void; onShow: (ending: EndingChoice) => void; onPick: (entry: MovementEntry) => void }) {
  const id = useId();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [right, setRight] = useState(0);
  const own = findStepEntry(entries, shown);
  const options = [ending, ...endingChoices.filter((item) => item !== ending)];

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const pop = popRef.current;
    const card = wrap?.closest('.tech-steps');
    if (!open || !wrap || !pop || !card) return;
    const box = card.getBoundingClientRect();
    const at = wrap.getBoundingClientRect();
    setRight(Math.min(Math.max(0, at.right - box.right + 12), at.right - pop.offsetWidth - box.left - 12));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) onOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [onOpen, open]);

  return (
    <span className="tech-ending" ref={wrapRef}>
      <Button
        className="tech-step"
        type="button"
        tabIndex={own ? undefined : -1}
        aria-disabled={own ? undefined : true}
        onClick={() => {
          if (own) onPick(own);
        }}
      >
        <span>{endingLabels[shown]}</span>
      </Button>
      <Button className="tech-ending__more" type="button" aria-label="Change ending" aria-expanded={open} aria-controls={id} onClick={() => onOpen(!open)}>
        <ChevronDown aria-hidden="true" />
      </Button>
      {open ? (
        <div className="tech-endings" id={id} ref={popRef} style={{ right, '--notch': `${14 - right}px` } as CSSProperties}>
          <p>Endings</p>
          {options.map((item) => (
            <button
              className={`tech-endings__item${item === shown ? ' is-on' : ''}`}
              type="button"
              key={item}
              aria-pressed={item === shown}
              onClick={() => {
                onShow(item);
                onOpen(false);
              }}
            >
              {endingLabels[item]}
              {item === ending ? <small>Usual</small> : null}
            </button>
          ))}
        </div>
      ) : null}
    </span>
  );
}

function TechModal({ entry, entries, onClose, onPick }: { entry: MovementEntry; entries: MovementEntry[]; onClose: () => void; onPick: (entry: MovementEntry) => void }) {
  const [tab, setTab] = useState<Tab>('overview');
  const [advanced, setAdvanced] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const [endingOpen, setEndingOpen] = useState(false);
  const [shown, setShown] = useState<EndingChoice | undefined>(entry.ending);
  const clip = (shown && entry.endingVideos?.[shown]) || entry.videoUrl;
  const tutorial = youtubeEmbedUrl(entry.tutorialUrl);
  const aliases = entry.aliases.length ? entry.aliases.join(', ') : 'No aliases';
  const hasAdvanced = useMemo(() => entry.steps.some((step) => {
    const item = parseStep(step);
    return item.add || item.remove;
  }), [entry.steps]);
  const steps = useMemo(() => entry.steps
    .map((step, index) => ({ step, index, item: parseStep(step) }))
    .filter(({ item }) => advanced ? !item.remove : !item.add), [advanced, entry.steps]);

  const showTip = (text: string) => (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const maxWidth = 320;
    const pad = 18;
    const min = pad + maxWidth / 2;
    const max = window.innerWidth - pad - maxWidth / 2;
    const x = max > min ? Math.min(Math.max(center, min), max) : window.innerWidth / 2;
    const arrow = Math.min(Math.max(center - x, -maxWidth / 2 + 16), maxWidth / 2 - 16);

    setTip({ text, x, y: rect.top, arrow });
  };

  useEffect(() => {
    setTab('overview');
    setAdvanced(false);
    setTip(null);
  }, [entry.name]);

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
      <HubDialogContent
        className="tech-dialog"
        size="lg"
        banner={images.backgrounds.tools.techlist}
        aria-label={entry.name}
        onEscapeKeyDown={(event) => {
          if (!endingOpen) return;
          event.preventDefault();
          setEndingOpen(false);
        }}
      >
        <HubDialogHeader
          title={entry.name}
          close={{ autoFocus: true }}
          actions={(
            <button
              className={`hub-icon-btn tech-advanced-toggle${advanced ? ' is-on' : ''}`}
              type="button"
              aria-label={advanced ? 'Hide additions' : 'Show additions'}
              aria-pressed={advanced}
              disabled={!hasAdvanced}
              onClick={() => {
                setAdvanced((value) => !value);
                setTip(null);
              }}
            >
              {advanced ? <ToggleRight aria-hidden="true" /> : <ToggleLeft aria-hidden="true" />}
            </button>
          )}
        />

        <HubDialogBody>
          <div className="tt-meta">
            <span>{kindLabels[entry.kind]}</span>
            <span className="tech-info-wrap" onMouseEnter={showTip(aliases)} onMouseMove={showTip(aliases)} onMouseLeave={() => setTip(null)}>
              <Info className="tech-info" aria-hidden="true" />
            </span>
          </div>

          {tutorial ? (
            <div className="tt-tabs" role="tablist" aria-label="Tech list tabs">
              <Button className={tab === 'overview' ? 'is-on' : ''} type="button" role="tab" aria-selected={tab === 'overview'} onClick={() => setTab('overview')}>
                Overview
              </Button>
              <Button className={tab === 'tutorial' ? 'is-on' : ''} type="button" role="tab" aria-selected={tab === 'tutorial'} onClick={() => setTab('tutorial')}>
                Tutorial
              </Button>
            </div>
          ) : null}

          {tab === 'overview' ? (
            <div className="tech-overview">
              {steps.length || entry.ending ? (
                <Card className="tech-steps">
                  {steps.map(({ step, index: stepIndex, item }, index) => {
                    const match = findStepEntry(entries, item.label);
                    const mark = item.optional ? '*' : item.add ? '+' : item.remove ? '-' : '';
                    const tipText = item.optional ? 'Optional' : item.add ? 'Addition' : '';
                    const stepButton = (
                      <Button
                        className={`tech-step${item.optional ? ' is-optional' : ''}${item.add ? ' is-addition' : ''}${item.remove ? ' is-remove' : ''}`}
                        type="button"
                        tabIndex={match ? undefined : -1}
                        aria-disabled={match ? undefined : true}
                        onClick={() => {
                          if (match) onPick(match);
                        }}
                      >
                        <span>{item.label}{mark ? <b className={item.add ? 'is-addition' : item.remove ? 'is-remove' : ''} aria-hidden="true">{mark}</b> : null}</span>
                      </Button>
                    );

                    return (
                      <span className="tech-step-wrap" key={`${step}-${stepIndex}`}>
                        {tipText ? (
                          <span className="tech-step-tip-wrap" onMouseEnter={showTip(tipText)} onMouseMove={showTip(tipText)} onMouseLeave={() => setTip(null)}>
                            {stepButton}
                          </span>
                        ) : stepButton}
                        {index < steps.length - 1 || entry.ending ? <span className="tech-arrow" aria-hidden="true">&rarr;</span> : null}
                      </span>
                    );
                  })}
                  {entry.ending && shown ? <EndingStep ending={entry.ending} shown={shown} entries={entries} open={endingOpen} onOpen={setEndingOpen} onShow={setShown} onPick={onPick} /> : null}
                </Card>
              ) : null}

              <Preview name={entry.name} url={clip} key={clip} />
            </div>
          ) : null}

          {tab === 'tutorial' && tutorial ? (
            <div className="tech-tutorial">
              <iframe
                src={tutorial}
                title={`${entry.name} tutorial`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : null}
        </HubDialogBody>
      </HubDialogContent>
      {tip && typeof document !== 'undefined' ? createPortal(
        <div
          className="tech-floating-tip"
          style={{
            left: tip.x,
            top: tip.y,
            '--tip-arrow': `${tip.arrow}px`,
          } as CSSProperties}
        >
          {tip.text}
        </div>,
        document.body,
      ) : null}
    </HubDialog>
  );
}

export default function TechList({ initial }: { initial: MovementEntry[] | null }) {
  const [entries, setEntries] = useState<MovementEntry[]>(initial ?? []);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<TechFilter>('all');
  const [selected, setSelected] = useState<MovementEntry | null>(null);
  const [loading, setLoading] = useState(!initial);
  const [error, setError] = useState('');
  const results = useMemo(() => searchTechs(entries, query, filter), [entries, filter, query]);

  // The page comes with the list. This only runs when the server had none.
  useEffect(() => {
    if (initial) return;
    let alive = true;

    fetchTechs()
      .then((data) => {
        if (alive) setEntries(data);
      })
      .catch(() => {
        if (alive) setError('Tech list is unavailable right now.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [initial]);

  return (
    <div className="tech-page">
      <section className="tech-search">
        <label>
          <span>Search movement</span>
          <input value={query} placeholder="Search techs, concepts, basics, aliases, steps..." onChange={(event) => setQuery(event.target.value)} />
        </label>

        <div className="tech-filters" aria-label="Tech list filters">
          {filters.map((item) => (
            <Button className={filter === item ? 'is-on' : ''} type="button" aria-pressed={filter === item} key={item} onClick={() => setFilter(item)}>
              {filterLabels[item]}
            </Button>
          ))}
        </div>
      </section>

      {error ? <Notice tone="error">{error}</Notice> : null}

      <section className="tech-results" aria-live="polite" aria-busy={loading}>
        {loading ? <ScreenReaderLoading>Loading movement entries...</ScreenReaderLoading> : null}
        {loading ? skeletons.map((_, index) => <CardSkeleton className="tech-card" key={index} />) : null}
        {!loading && !entries.length && !error ? <Notice>No movement entries found.</Notice> : null}
        {!loading && entries.length > 0 && !results.length ? <Notice>No entries matched your search.</Notice> : null}

        {results.map(({ entry, matchedAlias }) => (
          <TechCard entry={entry} title={matchedAlias ? `${matchedAlias}*` : entry.name} key={entry.name} onOpen={() => setSelected(entry)} />
        ))}
      </section>

      {selected ? <TechModal entry={selected} entries={entries} key={selected.name} onClose={() => setSelected(null)} onPick={setSelected} /> : null}
    </div>
  );
}
