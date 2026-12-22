'use client';

import Image from 'next/image';
import Link from '@/components/page-link';
import { MotionConfig, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { hubSections } from '@/lib/site-nav';
import type { NavItem } from '@/lib/site-nav';

type Box = { top: number; right: number; bottom: number; left: number; height: number };

const perRow = 4;
const full = { top: 0, right: 0, bottom: 0, left: 0 };
const ease = [0.22, 1, 0.36, 1] as const;

// Rows of at most four, as even as possible: 5 is 3 + 2, 9 is 3 + 3 + 3.
function rowsOf(items: NavItem[]) {
  const count = Math.ceil(items.length / perRow);
  const rows: NavItem[][] = [];
  let at = 0;
  for (let row = 0; row < count; row += 1) {
    const size = Math.ceil((items.length - at) / (count - row));
    rows.push(items.slice(at, at + size));
    at += size;
  }
  return rows;
}

export default function FeatureNav() {
  const [open, setOpen] = useState(false);
  // The category on screen. It stays set while the card shrinks back.
  const [shown, setShown] = useState<string | null>(null);
  const [box, setBox] = useState<Box>({ ...full, height: 0 });
  const navRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const focusCard = useRef(false);
  const reduced = useReducedMotion();
  const section = hubSections.find((item) => item.title === shown);

  // Where the small card sits: the open one grows out of it and shrinks back into it.
  const measure = useCallback((title: string) => {
    const grid = gridRef.current?.getBoundingClientRect();
    const card = cardRefs.current[title]?.getBoundingClientRect();
    if (!grid || !card) return;
    setBox({
      top: card.top - grid.top,
      right: grid.right - card.right,
      bottom: grid.bottom - card.bottom,
      left: card.left - grid.left,
      height: grid.height,
    });
  }, []);

  const show = (title: string) => {
    measure(title);
    setShown(title);
    setOpen(true);
  };

  const close = useCallback((returnFocus: boolean) => {
    if (shown) measure(shown);
    focusCard.current = returnFocus;
    setOpen(false);
  }, [measure, shown]);

  useEffect(() => {
    if (open) {
      tilesRef.current?.querySelector('a')?.focus({ preventScroll: true });
      const nav = navRef.current;
      if (nav && nav.getBoundingClientRect().top < 0) nav.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    } else if (focusCard.current && shown) {
      focusCard.current = false;
      cardRefs.current[shown]?.focus({ preventScroll: true });
    }
  }, [open, reduced, shown]);

  useEffect(() => {
    if (!open) return;

    // On click, not pointerdown: closing moves the page, and a link under the
    // pointer must not slide away before the click lands.
    const closeOutside = (event: MouseEvent) => {
      if (!navRef.current?.contains(event.target as Node)) close(false);
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || document.activeElement?.closest('[role="dialog"]')) return;
      close(true);
    };

    document.addEventListener('click', closeOutside);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('click', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [close, open]);

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: open ? 0.44 : 0.32, ease }}>
      <div className="hub-nav" ref={navRef}>
        <section className={`feature-grid${shown ? ' is-behind' : ''}${open ? ' is-hidden' : ''}`} aria-label="Hub sections" inert={open} ref={gridRef}>
          {hubSections.map((card) => (
            <Button
              className="feature-card"
              type="button"
              aria-expanded={open && shown === card.title}
              key={card.title}
              ref={(element) => {
                cardRefs.current[card.title] = element;
              }}
              onClick={() => show(card.title)}
            >
              <span className="feature-card__image" style={{ backgroundImage: `url(${card.bg})` }} />
              <span className="feature-card__shade" />
              <span className="feature-card__content">
                <strong>{card.title}</strong>
              </span>
            </Button>
          ))}
        </section>

        {section ? (
          <motion.section
            className={`hub-zoom${open ? ' is-open' : ''}`}
            aria-label={section.title}
            inert={!open}
            key={section.title}
            initial={{ height: box.height }}
            animate={{ height: open ? 'auto' : box.height }}
            onAnimationComplete={() => {
              if (!open) setShown(null);
            }}
          >
            <div className={`hub-tiles${section.items.length % 2 ? ' is-odd' : ''}`} ref={tilesRef}>
              {rowsOf(section.items).map((row, rowIndex) => (
                <div className="hub-tiles__row" key={row[0].href}>
                  {row.map((item, index) => (
                    <Link className="feature-nav__item" href={item.href} key={item.href} style={{ animationDelay: `${90 + (rowIndex + index) * 35}ms` }}>
                      <Image className="feature-nav__image" src={item.image} alt="" fill sizes="(max-width: 900px) 50vw, 290px" />
                      <span className="feature-nav__shade" />
                      <span className="feature-nav__content">
                        <strong>{item.title}</strong>
                        {item.badge ? <span className="feature-nav__badge">{item.badge}</span> : null}
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>

            <motion.div
              className="feature-card hub-zoom__card"
              initial={{ top: box.top, right: box.right, bottom: box.bottom, left: box.left }}
              animate={open ? full : { top: box.top, right: box.right, bottom: box.bottom, left: box.left }}
            >
              <span className="feature-card__image" style={{ backgroundImage: `url(${section.bg})` }} />
              <span className="feature-card__shade" />
              <button className="feature-card__content hub-zoom__close" type="button" onClick={() => close(true)}>
                <span className="back-btn">&#8592; Back</span>
                <strong>{section.title}</strong>
              </button>
            </motion.div>
          </motion.section>
        ) : null}
      </div>
    </MotionConfig>
  );
}
