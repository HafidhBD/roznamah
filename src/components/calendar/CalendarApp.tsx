'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, buttonClass, Container, cx, focusRing, SegmentedControl } from '@/components/ui';
import { JourneyBar, JourneyCount } from '@/components/site/JourneyBar';
import { splitCount, t, tn, type Lang } from '@/i18n/core';
import { DraftFailureAlert } from '@/components/plan-builder/DraftFailureAlert';
import { useDraftEvents } from '@/components/plan-builder/useDraftEvents';
import type { CalendarEventView } from '@/lib/draft';
import type { Recommendation, Selections } from '@/lib/recommend';
import { CustomEventForm } from './CustomEventForm';
import { DayPanel, Plus, type RecState } from './DayPanel';
import { ListView } from './ListView';
import { MonthView } from './MonthView';
import { covers, flattenItems, monthLabel, monthOnly, spanBounds, spanMonths } from './util';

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
    // Open where there is something to see: the first month with an occasion, from this month on if it is in the span.
    const now = Math.max(
      0,
      months.findIndex((m) => m.key === today.slice(0, 7)),
    );
    const filled = months.map((m) => items.some((it) => it.occ.start.startsWith(m.key)));
    const next = filled.indexOf(true, now);
    const any = filled.indexOf(true);
    return next >= 0 ? next : any >= 0 ? any : now;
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
  const empty = draft.count === 0;
  const [figure, countText] = splitCount(tn(lang, 'calendar.count', draft.count), draft.count);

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
    'flex size-11 items-center justify-center rounded-ctl border border-line-strong bg-surface text-ink transition-colors duration-150',
    'hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-line-strong disabled:hover:text-ink',
    focusRing,
  );

  return (
    <div className="flex flex-col pb-16">
      <section className="rz-band">
        <Container className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6 py-10 md:py-14">
          <div className="flex flex-col gap-3">
            <h1 className="font-display text-[44px] leading-[1.05] font-black text-white md:text-[64px]">
              {t(lang, 'calendar.title')}
            </h1>
            <p
              data-testid="calendar-count"
              data-count={draft.count}
              className="flex items-baseline gap-2.5 font-label text-sm font-medium text-on-brand-muted"
            >
              {figure && (
                <span className="tabular font-display text-[32px] leading-none font-extrabold text-white md:text-[40px]">
                  {figure}
                </span>
              )}{' '}
              {countText}
            </p>
          </div>
          <Button variant="inverse" size="lg" data-testid="add-custom" onClick={() => openCustom()}>
            <Plus />
            {t(lang, 'calendar.addCustom')}
          </Button>
        </Container>
      </section>

      <Container className="flex flex-col gap-6 pt-8 md:pt-10">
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
            className="flex flex-col items-center gap-5 border-y border-line px-6 py-16 text-center md:py-20"
          >
            <span
              aria-hidden
              data-filled="false"
              className="rz-outline tabular font-display text-[160px] leading-[0.85] font-black md:text-[200px]"
            >
              0
            </span>
            <h2 className="font-display text-2xl font-extrabold text-ink md:text-[32px]">
              {t(lang, 'calendar.empty.title')}
            </h2>
            <p className="max-w-md text-base leading-[1.8] text-muted">{t(lang, 'calendar.empty.body')}</p>
            <Link href="/#plan" data-testid="calendar-empty-cta" className={buttonClass('primary', 'lg')}>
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
              <p className="flex items-center gap-2 font-label text-xs text-muted">
                <span aria-hidden className="h-3 w-5 rounded-[2px] border border-dashed border-ink/50 bg-bg-subtle" />
                {t(lang, 'calendar.legend.estimated')}
              </p>
            </div>

            {view === 'month' ? (
              <section aria-label={monthLabel(lang, month.year, month.month0)} className="flex flex-col gap-6">
                <nav
                  aria-label={t(lang, 'calendar.monthStrip')}
                  className="-mx-4 overflow-x-auto border-y border-line px-4 sm:mx-0 sm:px-0"
                >
                  <ol className="flex min-w-max">
                    {months.map((m, i) => {
                      const on = i === index;
                      const n = counts.get(m.key) ?? 0;
                      return (
                        <li key={m.key} className="flex-1">
                          <button
                            type="button"
                            data-testid={`strip-${m.key}`}
                            aria-current={on ? 'true' : undefined}
                            onClick={() => setIndex(i)}
                            className={cx(
                              'relative flex min-h-14 w-full min-w-16 flex-col items-center justify-center gap-0.5 px-2.5 font-label text-xs transition-colors duration-150',
                              focusRing,
                              '-outline-offset-2',
                              on
                                ? 'bg-brand font-semibold text-white'
                                : 'text-ink hover:bg-brand-wash hover:text-brand',
                            )}
                          >
                            <span>{monthLabel(lang, m.year, m.month0, 'short')}</span>
                            <span
                              className={cx(
                                'tabular font-display text-[13px] font-extrabold',
                                on ? 'text-white' : n ? 'text-brand' : 'text-muted',
                              )}
                            >
                              {n}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </nav>

                <div className="flex items-end justify-between gap-4">
                  <h2
                    data-testid="month-title"
                    aria-live="polite"
                    className="flex flex-wrap items-baseline gap-x-4 font-display text-[44px] leading-none font-black text-ink md:text-[80px]"
                  >
                    <span>{monthOnly(lang, month.year, month.month0)}</span>
                    <span className="tabular text-2xl font-extrabold text-brand md:text-[40px]">{month.year}</span>
                  </h2>
                  <div className="flex shrink-0 gap-2 pb-1">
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
      </Container>

      {!empty && (
        <JourneyBar
          back={{
            href: selections.sector || selections.fields.length ? '/#results' : '/#plan',
            label: t(lang, 'journey.back.occasions'),
          }}
          next={
            <Link href="/studio" data-testid="journey-next" className={cx(buttonClass('inverse', 'sm'), 'shrink-0')}>
              {t(lang, 'journey.next.studio')}
            </Link>
          }
        >
          <JourneyCount lang={lang} count={draft.count} testId="journey-count" />
        </JourneyBar>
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
