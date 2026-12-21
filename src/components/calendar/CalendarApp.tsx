'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, buttonClass, cx, focusRing, SegmentedControl } from '@/components/ui';
import { t, type Lang } from '@/i18n/core';
import { DraftFailureAlert } from '@/components/plan-builder/DraftFailureAlert';
import { useDraftEvents } from '@/components/plan-builder/useDraftEvents';
import type { CalendarEventView } from '@/lib/draft';
import type { Recommendation, Selections } from '@/lib/recommend';
import { CustomEventForm } from './CustomEventForm';
import { DayPanel, Plus, type RecState } from './DayPanel';
import { ListView } from './ListView';
import { MonthView } from './MonthView';
import { YearBand, type BandMark } from './YearBand';
import { toHijri } from '@/lib/dates/hijri';
import { covers, flattenItems, monthLabel, spanBounds, spanMonths } from './util';

type Props = {
  lang: Lang;
  startMonth: string;
  weekStart: 0 | 1 | 6;
  primary: string;
  today: string;
  selections: Selections;
  initialEvents: CalendarEventView[];
};

type View = 'month' | 'list';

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

export function CalendarApp({ lang, startMonth, weekStart, primary, today, selections, initialEvents }: Props) {
  const draft = useDraftEvents(initialEvents);
  const months = useMemo(() => spanMonths(startMonth), [startMonth]);
  const bounds = useMemo(() => spanBounds(startMonth), [startMonth]);
  const items = useMemo(() => flattenItems(draft.events), [draft.events]);

  const [index, setIndex] = useState(() => {
    const i = months.findIndex((m) => m.key === today.slice(0, 7));
    return i >= 0 ? i : 0;
  });
  const [view, setView] = useState<View>('month');
  const [day, setDay] = useState<string | null>(null);
  const [customDate, setCustomDate] = useState<string | null>(null);
  const [recs, setRecs] = useState<RecState>({ status: 'loading' });
  const recsRequested = useRef(false);
  const [dismissed, setDismissed] = useState(false);

  const month = months[index];
  const counts = useMemo(() => {
    const c = new Map<string, number>();
    for (const it of items) c.set(it.occ.start.slice(0, 7), (c.get(it.occ.start.slice(0, 7)) ?? 0) + 1);
    return c;
  }, [items]);

  const bandMarks: BandMark[] = useMemo(
    () =>
      items.map((it) => ({
        key: `${it.event.id}-${it.occ.start}`,
        iso: it.occ.start,
        color: it.event.color,
        estimated: it.occ.status === 'estimated',
      })),
    [items],
  );
  const hijriSpan = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(
      lang === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : 'en-u-ca-islamic-umalqura-nu-latn',
      { timeZone: 'UTC', month: 'long' },
    );
    const first = new Date(Date.UTC(month.year, month.month0, 1, 12));
    const last = new Date(Date.UTC(month.year, month.month0 + 1, 0, 12));
    const [a, b] = [first, last].map((d) => ({ name: fmt.format(d), year: toHijri(d).year }));
    return a.name === b.name
      ? `${a.name} ${a.year}`
      : a.year === b.year
        ? `${a.name} – ${b.name} ${b.year}`
        : `${a.name} ${a.year} – ${b.name} ${b.year}`;
  }, [lang, month]);

  // Recommendations are fetched once, the first time a day is opened.
  useEffect(() => {
    if (!day || recsRequested.current) return;
    recsRequested.current = true;
    fetch('/api/recommendations', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ selections, startMonth }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((body: { items: Recommendation[] }) => setRecs({ status: 'ready', items: body.items }))
      .catch(() => setRecs({ status: 'error' }));
  }, [day, selections, startMonth]);

  useEffect(() => {
    if (draft.failure) setDismissed(false);
  }, [draft.failure]);

  const failureText =
    draft.failure && !dismissed ? t(lang, draft.failure === 'add' ? 'calendar.err.add' : 'calendar.err.remove') : null;
  const dayItems = day ? items.filter((it) => covers(it.occ, day)) : [];
  const empty = draft.events.length === 0;

  const openCustom = (date?: string) => {
    const d = date ?? (month.key === today.slice(0, 7) ? today : `${month.key}-01`);
    setCustomDate(d < bounds.min ? bounds.min : d > bounds.max ? bounds.max : d);
  };

  const select = (iso: string) => {
    setDay(iso);
  };

  const jumpFromList = (iso: string) => {
    const i = months.findIndex((m) => m.key === iso.slice(0, 7));
    if (i >= 0) setIndex(i);
    setDay(iso);
  };

  const navBtn = cx(
    'flex size-11 items-center justify-center rounded-full bg-surface text-ink ring-1 ring-line transition-colors duration-150',
    'hover:bg-brand-soft hover:text-brand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-surface disabled:hover:text-ink',
    focusRing,
  );

  return (
    <div className="flex flex-col gap-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-[32px] leading-snug font-extrabold text-ink md:text-[40px]">
            {t(lang, 'calendar.title')}
          </h1>
          <p className="text-[15px] text-muted">
            <span data-testid="calendar-count" className="tabular font-semibold text-brand">
              {draft.count}
            </span>{' '}
            {t(lang, 'calendar.count')}
            {!empty && <span className="max-sm:hidden">. {t(lang, 'hilal.calendar.lead')}</span>}
          </p>
        </div>
        <Button data-testid="add-custom" onClick={() => openCustom()} className="rounded-full px-6">
          <Plus />
          {t(lang, 'calendar.addCustom')}
        </Button>
      </header>

      <DraftFailureAlert
        lang={lang}
        failure={dismissed ? null : draft.failure}
        testId="calendar-error"
        onDismiss={() => {
          setDismissed(true);
          draft.clearFailure();
        }}
      />

      {empty ? (
        <section
          data-testid="calendar-empty"
          className="flex flex-col items-center gap-4 rounded-panel bg-surface px-6 py-16 text-center ring-1 ring-line md:py-20"
        >
          <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-night text-moon">
            <svg
              viewBox="0 0 24 24"
              className="size-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
              <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8 14h2M14 14h2M8 17h2" />
            </svg>
          </span>
          <h2 className="font-display text-xl font-semibold text-ink">{t(lang, 'calendar.empty.title')}</h2>
          <p className="max-w-md leading-relaxed text-muted">{t(lang, 'calendar.empty.body')}</p>
          <Link href="/" data-testid="calendar-empty-cta" className={cx(buttonClass('primary', 'md'), 'rounded-full px-7')}>
            {t(lang, 'calendar.empty.cta')}
          </Link>
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl<View>
              label={t(lang, 'calendar.views')}
              value={view}
              onChange={setView}
              options={[
                { value: 'month', label: t(lang, 'calendar.view.month'), testId: 'view-month' },
                { value: 'list', label: t(lang, 'calendar.view.list'), testId: 'view-list' },
              ]}
            />
            <p className="flex items-center gap-2 text-xs text-muted">
              <span
                aria-hidden
                className="h-3.5 w-6 rounded-full border border-dashed border-line-strong bg-surface"
              />
              {t(lang, 'calendar.legend.estimated')}
            </p>
          </div>

          {view === 'month' ? (
            <section aria-label={monthLabel(lang, month.year, month.month0)} className="flex flex-col gap-4">
              <nav
                aria-label={t(lang, 'calendar.monthStrip')}
                className="rounded-card bg-surface px-3 pt-3 pb-1 ring-1 ring-line md:px-5"
              >
                <YearBand
                  lang={lang}
                  startMonth={startMonth}
                  marks={bandMarks}
                  current={index}
                  onPick={setIndex}
                  counts={counts}
                  navLabel={t(lang, 'calendar.monthStrip')}
                />
              </nav>

              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2
                    data-testid="month-title"
                    aria-live="polite"
                    className="font-display text-2xl font-extrabold text-ink md:text-[28px]"
                  >
                    {monthLabel(lang, month.year, month.month0)}
                  </h2>
                  <p className="flex items-center gap-1.5 text-sm text-accent-ink">
                    <svg viewBox="0 0 12 12" aria-hidden className="size-3">
                      <path d="M7.6 1.4a4.8 4.8 0 1 0 3 7.9A4 4 0 0 1 7.6 1.4Z" fill="currentColor" />
                    </svg>
                    {hijriSpan}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    data-testid="month-prev"
                    aria-label={t(lang, 'calendar.prev')}
                    disabled={index === 0}
                    onClick={() => setIndex(index - 1)}
                    className={navBtn}
                  >
                    <Chevron />
                  </button>
                  <button
                    type="button"
                    data-testid="month-next"
                    aria-label={t(lang, 'calendar.next')}
                    disabled={index === 11}
                    onClick={() => setIndex(index + 1)}
                    className={navBtn}
                  >
                    <Chevron flip />
                  </button>
                </div>
              </div>

              <MonthView
                lang={lang}
                year={month.year}
                month0={month.month0}
                weekStart={weekStart}
                items={items}
                today={today}
                selected={day}
                onSelect={select}
              />
            </section>
          ) : (
            <ListView
              lang={lang}
              items={items}
              isBusy={draft.isBusy}
              onRemove={draft.removeRow}
              onSelect={jumpFromList}
            />
          )}
        </>
      )}

      {day && (
        <DayPanel
          lang={lang}
          iso={day}
          items={dayItems}
          recs={recs}
          isBusy={draft.isBusy}
          error={failureText}
          onRemove={draft.removeRow}
          onAdd={(id) => draft.add([id])}
          onAddCustom={() => {
            const d = day;
            setDay(null);
            openCustom(d);
          }}
          onClose={() => setDay(null)}
        />
      )}

      {customDate && (
        <CustomEventForm
          lang={lang}
          min={bounds.min}
          max={bounds.max}
          defaultDate={customDate}
          primary={primary}
          onClose={() => setCustomDate(null)}
          onSubmit={async (payload) => {
            const res = await draft.addCustom(payload);
            if (res.ok) {
              setCustomDate(null);
              const i = months.findIndex((m) => m.key === payload.date.slice(0, 7));
              if (i >= 0) setIndex(i);
            }
            return res;
          }}
        />
      )}
    </div>
  );
}
