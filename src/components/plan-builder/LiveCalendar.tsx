'use client';

import { useMemo, useState } from 'react';
import { monthOnly, monthLabel, weekdayLabel } from '@/components/calendar/util';
import { t, tn, type Lang } from '@/i18n/core';
import { hijriMonths } from '@/lib/dates/hijri';
import { monthGrid } from '@/lib/dates/month-grid';
import { fullestMonth, previewMonths, type Preview } from './preview';

export const previewCount = (lang: Lang, { items, matched }: Preview) =>
  tn(lang, matched ? 'plan.live.count' : 'plan.live.countAlways', items.length);

/** June and September: the Crown Prince and the King. Nothing is written over a face. */
const PORTRAITS = new Set([5, 8]);

/**
 * The calendar the answers are making, beside the questions: a wall calendar's sheet for one month with its best
 * fitting days marked and named, and under it the year's twelve months with what each one holds.
 */
export function LiveCalendar({ lang, preview, startMonth }: { lang: Lang; preview: Preview; startMonth: string }) {
  const months = useMemo(() => previewMonths(preview.items, startMonth), [preview, startMonth]);
  // Stays on its month while answers change, so the days are seen to light up.
  const [month0, setMonth0] = useState(() => fullestMonth(months));
  const month = months.find((m) => m.month0 === month0)!;
  const marked = new Set(month.top.map((e) => e.date));
  const others = month.count - month.top.length;
  const year = String(month.year);

  return (
    <section className="rz-live" aria-labelledby="live-title" data-testid="live-calendar">
      {/* eslint-disable-next-line @next/next/no-img-element -- decoration, sized in CSS */}
      <img
        className="rz-live__ribbon"
        src="/hero/ribbon.webp"
        srcSet="/hero/ribbon-1100.webp 1100w, /hero/ribbon.webp 2000w"
        sizes="100vw"
        alt=""
        width={2000}
        height={349}
        loading="lazy"
      />
      <div className="rz-live__inner">
        <div className="rz-sheet" data-testid="live-sheet">
          <div key={month0} className="rz-sheet__leaf">
            <div className="rz-sheet__photo" data-portrait={PORTRAITS.has(month0) || undefined} aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element -- decoration, sized in CSS */}
              <img src={`/plan/month/${String(month0 + 1).padStart(2, '0')}.webp`} alt="" loading="lazy" decoding="async" />
              <span className="tabular">
                {year.slice(0, 2)}
                <br />
                {year.slice(2)}
              </span>
            </div>
            <div className="rz-sheet__month">
              <div className="rz-sheet__head">
                <h3 id="live-title">
                  {monthOnly(lang, month.year, month0)}
                  <span className="sr-only"> {year}</span>
                </h3>
                <p className="tabular">{hijriMonths(lang, month.year, month0)}</p>
              </div>
              {/* The list below says the same in words. */}
              <div className="rz-sheet__grid tabular" aria-hidden>
                {Array.from({ length: 7 }, (_, dow) => (
                  <span key={dow} className="rz-sheet__dow">
                    {weekdayLabel(lang, dow, lang === 'ar' ? 'long' : 'short')}
                  </span>
                ))}
                {monthGrid(month.year, month0, 0)
                  .flat()
                  .map((iso, i) => (
                    <span key={i} className="rz-sheet__day" data-on={(iso && marked.has(iso)) || undefined}>
                      {iso && Number(iso.slice(8))}
                    </span>
                  ))}
              </div>
            </div>
            <div className="rz-sheet__list">
              <p>{t(lang, month.count === 0 ? 'plan.live.empty' : preview.matched ? 'plan.live.top' : 'plan.live.always')}</p>
              <ul>
                {month.top.map((e) => (
                  <li key={e.id}>
                    <b className="tabular">{Number(e.date.slice(8))}</b> <span>{e.title}</span>
                  </li>
                ))}
              </ul>
              {others > 0 && <p data-testid="live-more">{tn(lang, 'plan.live.more', others)}</p>}
            </div>
          </div>
        </div>

        <p className="rz-live__count tabular" data-testid="live-count" data-count={preview.items.length} aria-live="polite">
          {previewCount(lang, preview)}
        </p>
        <div className="rz-live__months" role="group" aria-label={t(lang, 'plan.live.months')}>
          {months.map((m) => (
            <button
              key={m.month0}
              type="button"
              data-testid={`live-month-${m.month0 + 1}`}
              aria-pressed={m.month0 === month0}
              aria-label={`${monthLabel(lang, m.year, m.month0)}: ${m.count === 0 ? t(lang, 'plan.live.empty') : tn(lang, 'calendar.count.short', m.count)}`}
              onClick={() => setMonth0(m.month0)}
            >
              <b className="tabular">{m.count}</b>
              <span>{lang === 'ar' ? monthOnly(lang, m.year, m.month0) : monthLabel(lang, m.year, m.month0, 'short')}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
