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
import { CropMarks, Sheet, Slug } from '@/components/site/press';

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
    'flex size-10 items-center justify-center rounded-lg border border-line-strong bg-white text-ink transition-colors duration-150',
    'hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-strong disabled:hover:text-ink',
    focusRing,
  );

  return (
    <div className="flex flex-col gap-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl leading-tight font-bold text-ink md:text-[40px]">
            {t(lang, 'calendar.title')}
          </h1>
          <p className="text-sm text-muted">
            <span data-testid="calendar-count" className="tabular font-semibold text-ink">
              {draft.count}
            </span>{' '}
            {t(lang, 'calendar.count')}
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
        <section data-testid="calendar-empty" className="flex justify-center px-4 py-6 sm:py-10">
          <div className="rz-lay relative flex w-full max-w-[30rem] flex-col items-center gap-4 rounded-[3px] bg-white px-6 pt-8 pb-10 text-center shadow-paper sm:px-10">
            <CropMarks />
            {/* a blank month page: the proof waiting for its first occasion */}
            <svg viewBox="0 0 168 120" aria-hidden className="mb-2 h-auto w-40 text-line-strong rtl:-scale-x-100">
              <rect x="0.5" y="0.5" width="167" height="119" rx="2" fill="none" stroke="currentColor" />
              <rect x="10" y="10" width="48" height="6" rx="1" fill="var(--brand)" opacity=".85" />
              <rect x="10" y="20" width="30" height="3" rx="1" fill="currentColor" />
              {Array.from({ length: 35 }, (_, i) => (
                <rect
                  key={i}
                  x={10 + (i % 7) * 21.4}
                  y={32 + Math.floor(i / 7) * 16.6}
                  width="19"
                  height="14.2"
                  rx="1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth=".8"
                />
              ))}
            </svg>
            <h2 className="font-display text-xl font-bold text-ink">{t(lang, 'calendar.empty.title')}</h2>
            <p className="max-w-sm leading-[1.8] text-muted">{t(lang, 'calendar.empty.body')}</p>
            <Link href="/" data-testid="calendar-empty-cta" className={cx(buttonClass('primary', 'md'), 'mt-2')}>
              {t(lang, 'calendar.empty.cta')}
            </Link>
          </div>
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl<View>
              label={t(lang, 'calendar.views')}
              value={view}
              onChange={setView}
              options={[
                {
                  value: 'month',
                  label: t(lang, 'calendar.view.month'),
                  testId: 'view-month',
                },
                {
                  value: 'list',
                  label: t(lang, 'calendar.view.list'),
                  testId: 'view-list',
                },
              ]}
            />
            <p className="flex items-center gap-2 text-xs text-muted">
              <span aria-hidden className="h-3 w-5 rounded-[3px] border border-dashed border-[#a99dbb] bg-white" />
              {t(lang, 'calendar.legend.estimated')}
            </p>
          </div>

          {view === 'month' ? (
            <section aria-label={monthLabel(lang, month.year, month.month0)} className="flex flex-col gap-4">
              <nav
                aria-label={t(lang, 'calendar.monthStrip')}
                className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
              >
                <ol className="flex min-w-max gap-1">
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
                            'flex min-h-12 min-w-16 flex-col items-center justify-center gap-0.5 rounded-lg border px-2.5 text-xs transition-colors duration-150',
                            focusRing,
                            on
                              ? 'border-brand bg-brand-soft font-semibold text-brand'
                              : 'border-transparent text-ink hover:border-line hover:bg-white',
                          )}
                        >
                          <span>{monthLabel(lang, m.year, m.month0, 'short')}</span>
                          <span className={cx('tabular text-[11px] font-normal', on ? 'text-brand' : 'text-muted')}>
                            {counts.get(m.key) ?? 0}
                          </span>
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
                  className="font-display text-xl font-semibold text-ink md:text-2xl"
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

              <div className="flex flex-col gap-4 pt-2 sm:px-0">
                <Sheet key={month.key} lay className="mx-0">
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
                </Sheet>
                <Slug className="pt-2">
                  <span className="font-semibold text-ink">{monthLabel(lang, month.year, month.month0)}</span>
                  <span aria-hidden>·</span>
                  <span>
                    {counts.get(month.key) ?? 0} {t(lang, 'plan.proof.inMonth')}
                  </span>
                  <span aria-hidden>·</span>
                  <span>
                    {index + 1} / {months.length}
                  </span>
                </Slug>
              </div>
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
