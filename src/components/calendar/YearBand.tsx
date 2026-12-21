'use client';

import { useEffect, useMemo, useRef } from 'react';
import { cx, focusRing } from '@/components/ui';
import { toHijri } from '@/lib/dates/hijri';
import type { Lang } from '@/i18n/core';
import { monthLabel, spanMonths } from './util';

const DAY_MS = 86_400_000;

export type BandMark = {
  key: string;
  /** `YYYY-MM-DD` */
  iso: string;
  color: string;
  estimated: boolean;
  /** Filled dot (in the plan) or a ring (only suggested). */
  filled?: boolean;
};

type Props = {
  lang: Lang;
  startMonth: string;
  marks: BandMark[];
  tone?: 'night' | 'light';
  /** Makes the Gregorian months buttons (the calendar's month navigation). */
  current?: number;
  onPick?: (index: number) => void;
  counts?: Map<string, number>;
  navLabel?: string;
  /** Animate the marks onto the track once, on first paint. */
  rise?: boolean;
  className?: string;
};

const hijriName = (lang: Lang, d: Date) =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : 'en-u-ca-islamic-umalqura-nu-latn', {
    timeZone: 'UTC',
    month: 'long',
  }).format(d);

/** The 12-month span in both calendars: Gregorian segments above, Umm al-Qura months below. */
function useSpan(startMonth: string, lang: Lang) {
  return useMemo(() => {
    const months = spanMonths(startMonth);
    const start = Date.UTC(months[0].year, months[0].month0, 1, 12);
    const last = months[11];
    const end = Date.UTC(last.year, last.month0 + 1, 1, 12);
    const total = Math.round((end - start) / DAY_MS);
    const greg = months.map((m) => {
      const from = Math.round((Date.UTC(m.year, m.month0, 1, 12) - start) / DAY_MS);
      const days = new Date(Date.UTC(m.year, m.month0 + 1, 0, 12)).getUTCDate();
      return { ...m, from, days };
    });
    const hijri: { from: number; days: number; name: string; year: number; first: boolean }[] = [];
    for (let i = 0; i < total; i++) {
      const date = new Date(start + i * DAY_MS);
      const h = toHijri(date);
      if (i === 0 || h.day === 1) {
        if (hijri.length) hijri[hijri.length - 1].days = i - hijri[hijri.length - 1].from;
        hijri.push({ from: i, days: 0, name: hijriName(lang, date), year: h.year, first: i === 0 || h.month === 1 });
      }
    }
    hijri[hijri.length - 1].days = total - hijri[hijri.length - 1].from;
    return { start, total, greg, hijri };
  }, [startMonth, lang]);
}

const Crescent = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 12 12" aria-hidden className={className}>
    <path d="M7.6 1.4a4.8 4.8 0 1 0 3 7.9A4 4 0 0 1 7.6 1.4Z" fill="currentColor" />
  </svg>
);

/**
 * The year band: the visitor's twelve months laid out by real day count, with the Hijri months
 * drifting beneath them, and each occasion marked where it falls. It shows at a glance the thing
 * Roznamah promises: every date placed correctly in both calendars.
 */
export function YearBand({
  lang,
  startMonth,
  marks,
  tone = 'light',
  current,
  onPick,
  counts,
  navLabel,
  rise = false,
  className,
}: Props) {
  const span = useSpan(startMonth, lang);
  const night = tone === 'night';
  const interactive = Boolean(onPick);
  const pct = (days: number) => `${(days / span.total) * 100}%`;

  // Keep the current month in view when the band scrolls on small screens (not on first paint).
  const scroller = useRef<HTMLDivElement>(null);
  const firstPaint = useRef(true);
  useEffect(() => {
    if (firstPaint.current) {
      firstPaint.current = false;
      return;
    }
    if (current === undefined) return;
    scroller.current
      ?.querySelector<HTMLElement>(`[data-band-index="${current}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [current]);

  const placed = useMemo(() => {
    const sorted = [...marks].sort((a, b) => a.iso.localeCompare(b.iso));
    const lanes: number[] = [];
    return sorted.flatMap((m, order) => {
      const day = Math.round((Date.UTC(+m.iso.slice(0, 4), +m.iso.slice(5, 7) - 1, +m.iso.slice(8, 10), 12) - span.start) / DAY_MS);
      if (day < 0 || day >= span.total) return [];
      // Marks closer than ~4 days stack in up to three lanes so none hides another.
      let lane = 0;
      while (lane < 2 && lanes[lane] !== undefined && day - lanes[lane] < 4) lane++;
      lanes[lane] = day;
      return [{ ...m, day, lane, order }];
    });
  }, [marks, span]);

  const ink = night ? 'text-white' : 'text-ink';
  const muted = night ? 'text-white/60' : 'text-muted';
  const hijriInk = night ? 'text-moon' : 'text-accent-ink';
  const rule = night ? 'border-white/15' : 'border-line';

  return (
    <div
      ref={scroller}
      className={cx(
        'overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      <div className={cx('relative', interactive ? 'min-w-[760px]' : 'min-w-[720px] md:min-w-[600px]')}>
        {/* Gregorian months */}
        <div className="relative h-11" {...(interactive ? { role: 'list', 'aria-label': navLabel } : {})}>
          {span.greg.map((m, i) => {
            const on = current === i;
            const style = { insetInlineStart: pct(m.from), width: pct(m.days) };
            const label = monthLabel(lang, m.year, m.month0, 'short');
            const n = counts?.get(m.key) ?? 0;
            const showYear = i === 0 || m.month0 === 0;
            return interactive ? (
              <div key={m.key} role="listitem" className="absolute inset-y-0" style={style}>
                <button
                  type="button"
                  data-testid={`strip-${m.key}`}
                  data-band-index={i}
                  aria-current={on ? 'true' : undefined}
                  onClick={() => onPick?.(i)}
                  className={cx(
                    'flex size-full flex-col items-center justify-center rounded-ctl text-[13px] leading-tight transition-colors duration-150',
                    focusRing,
                    on ? 'bg-night font-semibold text-white' : cx(ink, 'hover:bg-brand-soft'),
                  )}
                >
                  <span>{label}</span>
                  <span className={cx('tabular text-[11px]', on ? 'text-white/70' : muted)}>
                    {n}
                    <span className="sr-only"> {showYear ? m.year : ''}</span>
                  </span>
                </button>
              </div>
            ) : (
              <div
                key={m.key}
                className={cx('absolute inset-y-0 flex flex-col justify-end border-s ps-1.5 pb-1.5 text-xs', rule)}
                style={style}
              >
                <span className={cx('font-medium', ink)}>{label}</span>
                {showYear && <span className={cx('tabular text-[10px]', muted)}>{m.year}</span>}
              </div>
            );
          })}
        </div>

        {/* Track with the occasions */}
        <div className="relative h-10" aria-hidden>
          {current !== undefined && (
            <span
              className="absolute inset-y-1 rounded-ctl bg-brand-soft transition-[inset-inline-start,width] duration-300"
              style={{ insetInlineStart: pct(span.greg[current].from), width: pct(span.greg[current].days) }}
            />
          )}
          <span className={cx('absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full wave-line', night ? 'opacity-90' : 'opacity-60')} />
          {placed.map((m) => (
            <span
              key={m.key}
              className={cx(
                'absolute size-2.5 -translate-x-1/2 rounded-full rtl:translate-x-1/2',
                rise && 'rz-rise',
                night ? 'ring-2 ring-night' : 'ring-2 ring-surface',
              )}
              style={{
                insetInlineStart: `${((m.day + 0.5) / span.total) * 100}%`,
                top: `calc(50% - 5px + ${[0, -9, 9][m.lane]}px)`,
                background: m.filled === false || m.estimated ? (night ? 'var(--night)' : 'var(--surface)') : m.color,
                boxShadow: `inset 0 0 0 2px ${m.color}`,
                animationDelay: rise ? `${200 + m.order * 35}ms` : undefined,
              }}
            />
          ))}
        </div>

        {/* Umm al-Qura months */}
        <div className="relative h-9" aria-hidden>
          {span.hijri.map((h) => (
            <div
              key={h.from}
              className={cx('absolute inset-y-0 flex items-start gap-1 border-s pt-1.5 ps-1.5 text-xs', rule, hijriInk)}
              style={{ insetInlineStart: pct(h.from), width: pct(h.days) }}
            >
              {h.days > 12 && (
                <>
                  <Crescent className="mt-[3px] size-2.5 shrink-0" />
                  <span className="truncate">
                    {h.name}
                    {h.first && <span className="tabular opacity-75"> {h.year}</span>}
                  </span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
