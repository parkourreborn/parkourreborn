import type { ComponentType, ReactNode, SVGProps } from 'react';
import { SearchX, TriangleAlert } from 'lucide-react';

type NoticeTone = 'error' | 'empty' | 'info';

type NoticeProps = {
  tone?: NoticeTone;
  /** Override the tone's default icon (e.g. VideoOff for an empty video slot). */
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  className?: string;
  children: ReactNode;
};

const toneClass: Record<NoticeTone, string> = {
  error: 'tt-note tt-note--bad',
  empty: 'tt-state',
  info: 'tt-note',
};

const toneIcon: Record<NoticeTone, ComponentType<SVGProps<SVGSVGElement>> | null> = {
  error: TriangleAlert,
  empty: SearchX,
  info: null,
};

/** One shared error / empty / info line: icon + text in a hairline box. */
export function Notice({ tone = 'empty', icon, className = '', children }: NoticeProps) {
  const Icon = icon ?? toneIcon[tone];

  return (
    <div className={`${toneClass[tone]} ${className}`.trim()} role={tone === 'error' ? 'alert' : undefined}>
      {Icon ? <Icon className="notice-icon" aria-hidden="true" /> : null}
      <span>{children}</span>
    </div>
  );
}
