'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { CalendarDocument } from '@/components/calendar-document/CalendarDocument';
import { DEFAULT_FORMAT, monthYear } from '@/components/calendar-document/doc';
import { CropMarks, RegMark, Slug } from '@/components/site/press';
import { cx, focusRing } from '@/components/ui';
import { t, type Lang } from '@/i18n/core';
import type { CalendarSnapshot } from '@/lib/snapshot-core';

const PAGE_PX = 793.7;
const PAGE_RATIO = 297 / 210;

/** A day just printed on the proof: the date and a key that changes on every add. */
export type ProofMark = { iso: string; key: number };

/** One month page of the visitor's calendar, scaled into a frame `scale` times its real size. */
export function ProofPage({
  snapshot,
  month,
  scale,
  className,
}: {
  snapshot: CalendarSnapshot;
  month: number;
  scale: number;
  className?: string;
}) {
  return (
    <div
      className={cx('relative overflow-hidden bg-white', className)}
      style={{ width: PAGE_PX * scale, height: PAGE_PX * PAGE_RATIO * scale }}
    >
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: PAGE_PX, transform: `scale(${scale})` }}>
        <CalendarDocument data={snapshot} format={DEFAULT_FORMAT} mode="preview" pages={[month + 1]} />
      </div>
    </div>
  );
}

const Chevron = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 20 20" className={`size-4 ${flip ? 'rotate-180 rtl:rotate-0' : 'rtl:rotate-180'}`} aria-hidden>
    <path
      d="M12.5 4.5 7 10l5.5 5.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * The plan builder's signature: a sticky proof of one month page, rendered by the print component
 * from the visitor's own design and current draft. When an occasion is added the proof turns to its
 * month and a registration mark lands on its day.
 */
export function LiveProof({
  lang,
  snapshot,
  month,
  onMonth,
  mark,
}: {
  lang: Lang;
  snapshot: CalendarSnapshot;
  month: number;
  onMonth: (month: number) => void;
  mark: ProofMark | null;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<{
    x: number;
    y: number;
    key: number;
  } | null>(null);
  const m = snapshot.months[month];
  const inMonth = new Set(
    Object.values(m.events)
      .flat()
      .map((e) => e.id),
  ).size;

  // Find the printed cell of the day just added and set the registration mark on it.
  useLayoutEffect(() => {
    if (!mark || !frame.current) return;
    const cell = frame.current.querySelector<HTMLElement>(`[data-date="${mark.iso}"]`);
    if (!cell) return setSpot(null);
    const f = frame.current.getBoundingClientRect();
    const c = cell.getBoundingClientRect();
    setSpot({
      x: c.left - f.left + c.width / 2,
      y: c.top - f.top + c.height / 2,
      key: mark.key,
    });
  }, [mark, month]);

  const nav = cx(
    'flex size-8 items-center justify-center rounded-lg border border-line-strong bg-white text-ink transition-colors duration-150',
    'hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-strong disabled:hover:text-ink',
    focusRing,
  );

  return (
    <section aria-label={t(lang, 'plan.proof.title')} data-testid="live-proof" className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-[15px] font-semibold text-ink">
          <span aria-hidden className="size-2 rounded-full bg-accent" />
          {t(lang, 'plan.proof.title')}
        </h2>
        <div className="flex gap-1.5">
          <button
            type="button"
            className={nav}
            aria-label={t(lang, 'studio.preview.prev')}
            disabled={month === 0}
            onClick={() => onMonth(month - 1)}
          >
            <Chevron />
          </button>
          <button
            type="button"
            className={nav}
            aria-label={t(lang, 'studio.preview.next')}
            disabled={month === snapshot.months.length - 1}
            onClick={() => onMonth(month + 1)}
          >
            <Chevron flip />
          </button>
        </div>
      </div>

      <div className="flex justify-center px-6 pt-2">
        <div
          key={month}
          ref={frame}
          className="rz-lay relative rounded-[3px] shadow-paper ring-1 ring-black/5"
          aria-hidden
        >
          <CropMarks />
          <ProofPage snapshot={snapshot} month={month} scale={0.36} className="rounded-[3px]" />
          {spot && (
            <RegMark
              key={spot.key}
              className="rz-pulse pointer-events-none absolute size-11 text-brand"
              style={{ left: spot.x, top: spot.y }}
            />
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5 px-1 pt-2">
        <Slug>
          <span className="font-semibold text-ink" aria-live="polite">
            {monthYear(lang, m.year, m.month0)}
          </span>
          <span aria-hidden>·</span>
          <span>
            {inMonth} {t(lang, 'plan.proof.inMonth')}
          </span>
          <span aria-hidden>·</span>
          <span dir="ltr">A4</span>
        </Slug>
        <p className="text-[13px] leading-relaxed text-muted">{t(lang, 'plan.proof.hint')}</p>
      </div>
    </section>
  );
}
