'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { CalendarDocument, pageSizeMm } from '@/components/calendar-document/CalendarDocument';
import { DEFAULT_FORMAT, monthName } from '@/components/calendar-document/doc';
import { cx, focusRing } from '@/components/ui';
import { t, type Lang } from '@/i18n/core';
import type { CalendarSnapshot } from '@/lib/snapshot-core';

const PX_PER_MM = 96 / 25.4;
const PAGES = 13;

const Chevron = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 20 20" className={`size-5 ${flip ? 'rotate-180 rtl:rotate-0' : 'rtl:rotate-180'}`} aria-hidden>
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
 * Shows one page of the real mm-sized document, scaled with a CSS transform to fit the column
 * width (and, on large screens, the viewport height) — so the preview is exactly what prints.
 */
export function StudioPreview({ lang, snapshot }: { lang: Lang; snapshot: CalendarSnapshot }) {
  const [index, setIndex] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const format = DEFAULT_FORMAT;
  const { width: w, height: h } = pageSizeMm(format);
  const wPx = w * PX_PER_MM;
  const hPx = h * PX_PER_MM;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const byWidth = (el.clientWidth - 24) / wPx; // minus the padding that leaves room for crop marks
      const wide = window.matchMedia('(min-width: 1024px)').matches;
      const byHeight = wide ? Math.max(0.45, (window.innerHeight - 330) / hPx) : Infinity;
      setScale(Math.min(byWidth, byHeight, 1.2));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [wPx, hPx]);

  const label = (i: number) => {
    if (i === 0) return t(lang, 'studio.preview.cover');
    const m = snapshot.months[i - 1];
    return `${monthName(lang, m.year, m.month0)} ${m.year}`;
  };
  const short = (i: number) => {
    if (i === 0) return t(lang, 'studio.preview.cover');
    const m = snapshot.months[i - 1];
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', {
      timeZone: 'UTC',
      month: 'short',
    }).format(new Date(Date.UTC(m.year, m.month0, 1, 12)));
  };

  const navBtn = cx(
    'flex size-10 items-center justify-center rounded-ctl border border-line-strong bg-surface text-ink transition-colors duration-150',
    'hover:border-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-strong',
    focusRing,
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="preview-prev"
          aria-label={t(lang, 'studio.preview.prev')}
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className={navBtn}
        >
          <Chevron />
        </button>
        <div className="text-center">
          <p
            data-testid="preview-index"
            data-index={index}
            className="font-display font-semibold text-ink"
            aria-live="polite"
          >
            {label(index)}
          </p>
          <p className="tabular text-xs text-muted">
            {index + 1} / {PAGES} · {t(lang, 'studio.preview.format')}
          </p>
        </div>
        <button
          type="button"
          data-testid="preview-next"
          aria-label={t(lang, 'studio.preview.next')}
          disabled={index === PAGES - 1}
          onClick={() => setIndex((i) => Math.min(PAGES - 1, i + 1))}
          className={navBtn}
        >
          <Chevron flip />
        </button>
      </div>

      <div ref={box} className="w-full px-3 py-3">
        <div
          data-testid="preview"
          className="crop mx-auto bg-white shadow-[0_1px_0_rgb(29_20_40/0.06),0_18px_40px_-20px_rgb(29_20_40/0.5)]"
          style={{ width: wPx * scale, height: hPx * scale, visibility: scale ? 'visible' : 'hidden' }}
        >
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute left-0 top-0"
              style={{ width: wPx, transform: `scale(${scale})`, transformOrigin: '0 0' }}
            >
              <CalendarDocument data={snapshot} format={format} mode="preview" pages={[index]} />
            </div>
          </div>
        </div>
      </div>

      <nav
        aria-label={t(lang, 'studio.preview.pages')}
        className="-mx-1 flex gap-1.5 overflow-x-auto px-1 py-1 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] rtl:[mask-image:linear-gradient(to_left,black_calc(100%-2rem),transparent)]"
      >
        {Array.from({ length: PAGES }, (_, i) => (
          <button
            key={i}
            type="button"
            data-testid={`preview-page-${i}`}
            aria-current={i === index ? 'page' : undefined}
            onClick={() => setIndex(i)}
            className={cx(
              'min-h-8 shrink-0 rounded-ctl border px-3 text-xs transition-colors duration-150',
              focusRing,
              i === index
                ? 'border-ink bg-ink font-semibold text-white'
                : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink',
            )}
          >
            {short(i)}
          </button>
        ))}
      </nav>
    </div>
  );
}
