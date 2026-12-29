'use client';

import { useMemo, useState } from 'react';
import { cx, focusRing } from '@/components/ui';
import { t, type Lang } from '@/i18n/core';
import type { Recommendation } from '@/lib/recommend';
import { FIT_DOT } from './fit';
import { RecommendationCard } from './RecommendationCard';

type Filter = 'all' | 'high' | 'good' | 'low' | 'added';

type Props = {
  recs: Recommendation[];
  lang: Lang;
  has: (id: string) => boolean;
  isBusy: (id: string) => boolean;
  onToggle: (id: string) => void;
};

const monthKey = (r: Recommendation) => r.occurrences[0]?.start.slice(0, 7) ?? '';

function monthLabel(key: string, lang: Lang, style: 'long' | 'short') {
  const locale = lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB';
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    month: style,
    ...(style === 'long' && { year: 'numeric' }),
  }).format(new Date(`${key}-01T12:00:00Z`));
}

/**
 * Every suggestion at once, set out as the calendar it will become: month by month in date order. A bar
 * that stays in reach filters by fit (or to what is already added) and jumps between months, so a long
 * list never needs paging.
 */
export function RecommendationList({ recs, lang, has, isBusy, onToggle }: Props) {
  const [filter, setFilter] = useState<Filter>('all');

  const counts = useMemo(() => {
    const c = { all: recs.length, high: 0, good: 0, low: 0, added: 0 };
    for (const r of recs) {
      c[r.band]++;
      if (has(r.eventId)) c.added++;
    }
    return c;
  }, [recs, has]);

  const months = useMemo(() => {
    const shown = recs.filter((r) =>
      filter === 'all' ? true : filter === 'added' ? has(r.eventId) : r.band === filter,
    );
    const byMonth = new Map<string, Recommendation[]>();
    for (const r of [...shown].sort(
      (a, b) =>
        monthKey(a).localeCompare(monthKey(b)) ||
        a.occurrences[0].start.localeCompare(b.occurrences[0].start) ||
        b.score - a.score,
    )) {
      const key = monthKey(r);
      byMonth.set(key, [...(byMonth.get(key) ?? []), r]);
    }
    return [...byMonth.entries()];
  }, [recs, filter, has]);

  const jump = (key: string) => {
    const el = document.getElementById(`rec-month-${key}`);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: t(lang, 'plan.filter.all') },
    { key: 'high', label: t(lang, 'plan.fit.high') },
    { key: 'good', label: t(lang, 'plan.fit.good') },
    { key: 'low', label: t(lang, 'plan.fit.low') },
    { key: 'added', label: t(lang, 'plan.filter.added') },
  ];

  return (
    <div data-testid="rec-list">
      <div className="sticky top-16 z-10 -mx-4 flex flex-col gap-3 border-b-2 border-ink bg-surface/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-surface/85 md:-mx-0 md:px-0">
        <div role="radiogroup" aria-label={t(lang, 'plan.filter.label')} className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          {filters.map((f) => {
            const on = filter === f.key;
            const n = counts[f.key];
            return (
              <button
                key={f.key}
                type="button"
                role="radio"
                aria-checked={on}
                data-testid={`rec-filter-${f.key}`}
                disabled={n === 0 && !on}
                onClick={() => setFilter(f.key)}
                className={cx(
                  'inline-flex h-9 shrink-0 items-center gap-2 rounded-ctl border px-3 font-label text-sm font-semibold transition-colors duration-150 disabled:opacity-40',
                  on ? 'border-ink bg-ink text-white' : 'border-line-strong bg-surface text-ink hover:border-ink',
                  focusRing,
                )}
              >
                {f.key !== 'all' && f.key !== 'added' && (
                  <span aria-hidden className={cx('size-2 rounded-full', FIT_DOT[f.key])} />
                )}
                {f.label}
                <span className={cx('tabular text-xs', on ? 'text-white/75' : 'text-muted')}>{n}</span>
              </button>
            );
          })}
        </div>
        {months.length > 1 && (
          <nav
            aria-label={t(lang, 'plan.months.nav')}
            className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0"
          >
            <ul className="flex gap-1.5">
              {months.map(([key, list]) => (
                <li key={key} className="shrink-0">
                  <button
                    type="button"
                    data-testid="rec-month-jump"
                    onClick={() => jump(key)}
                    className={cx(
                      'inline-flex h-8 items-center gap-1.5 rounded-tag bg-bg-subtle px-2.5 text-[13px] font-semibold text-ink transition-colors duration-150 hover:bg-brand-wash',
                      focusRing,
                    )}
                  >
                    {monthLabel(key, lang, 'short')}
                    <span className="tabular text-xs font-medium text-muted">{list.length}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      {months.length === 0 ? (
        <p className="py-8 text-muted" data-testid="rec-filter-empty">
          {t(lang, 'plan.results.filterEmpty')}
        </p>
      ) : (
        months.map(([key, list]) => (
          <section
            key={key}
            id={`rec-month-${key}`}
            aria-labelledby={`rec-month-title-${key}`}
            className="scroll-mt-44"
          >
            <h3
              id={`rec-month-title-${key}`}
              className="flex items-baseline gap-3 border-b border-line pt-8 pb-3 font-display text-xl font-extrabold text-ink md:text-2xl"
            >
              {monthLabel(key, lang, 'long')}
              <span className="tabular font-label text-sm font-medium text-muted">{list.length}</span>
            </h3>
            <ul>
              {list.map((r) => (
                <li key={r.eventId}>
                  <RecommendationCard
                    rec={r}
                    lang={lang}
                    added={has(r.eventId)}
                    busy={isBusy(r.eventId)}
                    onToggle={() => onToggle(r.eventId)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
