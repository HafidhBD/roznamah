'use client';

import { useState } from 'react';
import { cx, focusRing } from '@/components/ui';
import { DualDate, KindDot } from '@/components/site/DualDate';
import type { PlannerMonth } from '@/components/site/year';

type Labels = {
  title: string;
  sub: string;
  months: string;
  today: string;
  none: string;
  estimated: string;
  confirmed: string;
  more: string;
};

const MAX_ENTRIES = 5;

/** The month's days as a 7-column field of points; an occasion's day takes its colour, today is blue. */
function MiniMonth({ month, today }: { month: PlannerMonth; today: string }) {
  const marked = new Map<number, string>();
  for (const e of month.entries) if (!marked.has(e.day)) marked.set(e.day, e.color);
  const todayDay = today.slice(0, 7) === month.key ? Number(today.slice(8)) : 0;
  return (
    <span aria-hidden className="mt-auto grid grid-cols-7 gap-[3px] px-1 pt-1">
      {Array.from({ length: month.lead }, (_, i) => (
        <span key={`b${i}`} />
      ))}
      {Array.from({ length: month.days }, (_, i) => {
        const d = i + 1;
        const color = d === todayDay ? 'var(--today)' : marked.get(d);
        return (
          <span
            key={d}
            className="mx-auto size-[5px] rounded-full"
            style={{ background: color ?? '#dccfe8', transform: color ? 'scale(1.35)' : undefined }}
          />
        );
      })}
    </span>
  );
}

/**
 * The home's wall planner: twelve month columns on wide screens, a 3×4 grid of mini months on small
 * ones (tap a month to read its occasions). Real occasions only: the visitor's own, or before any
 * pick, the national and religious ones of the span.
 */
export function YearPlanner({ months, today, labels }: { months: PlannerMonth[]; today: string; labels: Labels }) {
  const todayKey = today.slice(0, 7);
  const firstBusy = Math.max(
    0,
    months.findIndex((m) => m.entries.length > 0),
  );
  const [open, setOpen] = useState(firstBusy);
  const selected = months[open];

  return (
    <section data-testid="year-planner" aria-labelledby="planner-title" className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="flex max-w-3xl flex-col gap-1.5">
          <h2 id="planner-title" className="font-display text-[22px] leading-snug font-semibold text-ink md:text-2xl">
            {labels.title}
          </h2>
          <p className="text-[15px] leading-relaxed text-muted">{labels.sub}</p>
        </div>
        <ul className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted">
          <li className="flex items-center gap-1.5">
            <KindDot color="var(--brand)" />
            {labels.confirmed}
          </li>
          <li className="flex items-center gap-1.5">
            <KindDot color="var(--brand)" estimated />
            {labels.estimated}
          </li>
        </ul>
      </div>

      {/* Wide screens: the wall planner, twelve columns side by side. */}
      <ol aria-label={labels.months} className="hidden grid-cols-12 gap-1.5 lg:grid">
        {months.map((m, mi) => {
          const isNow = m.key === todayKey;
          const extra = m.entries.length - MAX_ENTRIES;
          return (
            <li
              key={m.key}
              data-testid="planner-month"
              className={cx(
                'flex min-h-[232px] min-w-0 flex-col gap-3 rounded-2xl px-2 pt-3 pb-2.5',
                m.entries.length ? 'bg-lav' : 'bg-lav/55',
                isNow && 'ring-2 ring-today',
              )}
            >
              <div className="flex flex-col gap-0.5 px-0.5">
                <h3 className="flex items-center justify-between gap-1 font-display text-[14px] leading-tight font-semibold text-ink xl:text-[15px]">
                  {m.long}
                  {isNow && (
                    <span className="rounded-full bg-today px-1.5 text-[10px] leading-4 font-semibold text-ink">
                      {labels.today}
                    </span>
                  )}
                </h3>
                <p className="text-[11px] leading-snug text-[#6a5d7a]" title={m.hijri}>
                  {m.hijriNames}
                </p>
              </div>
              <ul className="flex flex-col gap-2">
                {m.entries.slice(0, MAX_ENTRIES).map((e, ei) => (
                  <li
                    key={e.id}
                    title={e.title}
                    className="yp-rise flex flex-col gap-1 rounded-xl bg-surface px-1.5 pt-1.5 pb-2"
                    style={{ animationDelay: `${(mi * 2 + ei) * 20}ms` }}
                  >
                    <span className="flex items-start justify-between gap-1">
                      <DualDate day={e.day} hijriDay={e.hijriDay} size="sm" />
                      <KindDot color={e.color} estimated={e.estimated} className="mt-1" />
                    </span>
                    <span className="line-clamp-3 text-[12px] leading-[1.35] font-medium break-words hyphens-auto text-ink">
                      {e.title}
                    </span>
                  </li>
                ))}
              </ul>
              {extra > 0 && (
                <p className="px-1 text-[12px] font-semibold text-brand">
                  +{extra} {labels.more}
                </p>
              )}
              <MiniMonth month={m} today={today} />
            </li>
          );
        })}
      </ol>

      {/* Small screens: twelve mini months; tapping one reads out its occasions below. */}
      <div className="flex flex-col gap-3 lg:hidden">
        <ol aria-label={labels.months} className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
          {months.map((m, i) => {
            const on = i === open;
            const isNow = m.key === todayKey;
            return (
              <li key={m.key} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={on}
                  aria-controls="planner-detail"
                  onClick={() => setOpen(i)}
                  className={cx(
                    'flex h-full min-h-[76px] w-full flex-col items-start gap-1 rounded-2xl border px-2.5 py-2 text-start transition-[background-color,border-color] duration-200',
                    focusRing,
                    on ? 'border-brand bg-lav' : 'border-transparent bg-lav/70 hover:bg-lav',
                    isNow && !on && 'border-today',
                  )}
                >
                  <span className="flex w-full items-baseline justify-between gap-1">
                    <span className={cx('font-display text-[15px] font-semibold', on ? 'text-brand' : 'text-ink')}>
                      {m.short}
                    </span>
                    {m.entries.length > 0 && (
                      <span className="tabular text-[11px] text-[#6a5d7a]">{m.entries.length}</span>
                    )}
                  </span>
                  <span className="flex flex-wrap gap-1" aria-hidden>
                    {m.entries.slice(0, 8).map((e) => (
                      <KindDot key={e.id} color={e.color} estimated={e.estimated} />
                    ))}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div id="planner-detail" aria-live="polite" className="rounded-2xl border border-line bg-surface p-4">
          <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <span className="font-display text-[17px] font-semibold text-ink">{selected.long}</span>
            <span className="text-[13px] text-muted">{selected.hijri}</span>
          </p>
          {selected.entries.length === 0 ? (
            <p className="mt-3 text-[15px] text-muted">{labels.none}</p>
          ) : (
            <ul className="mt-3 flex flex-col divide-y divide-line">
              {selected.entries.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-2.5">
                  <DualDate day={e.day} hijriDay={e.hijriDay} />
                  <KindDot color={e.color} estimated={e.estimated} />
                  <span className="min-w-0 flex-1 text-[15px] leading-snug font-medium text-ink">{e.title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
