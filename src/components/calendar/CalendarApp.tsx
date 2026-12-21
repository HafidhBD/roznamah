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
    'flex size-10 items-center justify-center rounded-ctl border border-line-strong bg-surface text-ink transition-colors duration-150',
    'hover:border-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-strong',
    focusRing,
  );

  return (
    <div className="flex flex-col gap-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-5 border-b border-line-strong pb-6">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[34px] leading-tight font-bold text-ink md:text-[44px]">
            {t(lang, 'calendar.title')}
          </h1>
          <p className="max-w-xl text-[15px] leading-relaxed text-muted">
            <span data-testid="calendar-count" className="tabular font-display font-semibold text-ink">
              {draft.count}
            </span>{' '}
            {t(lang, 'calendar.count')}
            {!empty && <span className="max-sm:hidden">. {t(lang, 'proof.calendar.lead')}</span>}
          </p>
        </div>
        <Button data-testid="add-custom" onClick={() => openCustom()}>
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
          className="crop mx-auto flex w-full max-w-2xl flex-col items-center gap-4 border border-line bg-surface px-6 py-16 text-center md:py-20"
        >
          <span aria-hidden className="flex size-14 items-center justify-center rounded-card border border-ink text-ink">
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
          <Link href="/" data-testid="calendar-empty-cta" className={buttonClass('primary', 'md')}>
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
                className="h-3 w-5 rounded-[3px] border border-dashed border-line-strong bg-bg-subtle"
              />
              {t(lang, 'calendar.legend.estimated')}
            </p>
          </div>

          {view === 'month' ? (
            <section aria-label={monthLabel(lang, month.year, month.month0)} className="flex flex-col gap-4">
              <nav
                aria-label={t(lang, 'calendar.monthStrip')}
                className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
              >
                <ol className="grid min-w-max grid-cols-[repeat(12,minmax(4.25rem,1fr))] gap-px border border-line bg-line sm:min-w-0">
                  {months.map((m, i) => {
                    const on = i === index;
                    return (
                      <li key={m.key}>
                        <button
                          type="button"
                          data-testid={`strip-${m.key}`}
                          aria-current={on ? 'true' : undefined}
                          onClick={() => setIndex(i)}
                          className={cx(
                            'relative flex min-h-14 w-full flex-col items-center justify-center gap-1 px-2 text-xs transition-colors duration-150',
                            focusRing,
                            '-outline-offset-2',
                            on ? 'bg-ink font-semibold text-white' : 'bg-surface text-ink hover:bg-bg-subtle',
                          )}
                        >
                          <span>{monthLabel(lang, m.year, m.month0, 'short')}</span>
                          <span className="flex items-center gap-[3px]" aria-hidden>
                            {Array.from({ length: Math.min(counts.get(m.key) ?? 0, 5) }, (_, k) => (
                              <span key={k} className={cx('size-1 rounded-full', on ? 'bg-white' : 'bg-brand')} />
                            ))}
                            {!counts.get(m.key) && <span className={cx('h-px w-3', on ? 'bg-white/60' : 'bg-line-strong')} />}
                          </span>
                          <span className="sr-only">{counts.get(m.key) ?? 0}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>

              <div className="flex items-center justify-between gap-3">
                <h2
                  data-testid="month-title"
                  aria-live="polite"
                  className="font-display text-2xl font-bold text-ink md:text-[28px]"
                >
                  {monthLabel(lang, month.year, month.month0)}
                </h2>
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
