'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Alert, Button, buttonClass, cx, Field, inputClass } from '@/components/ui';
import { t, type Lang } from '@/i18n/core';
import type { CalendarEventView } from '@/lib/draft';
import type { Recommendation, Selections } from '@/lib/recommend';
import { ChoiceChip } from './ChoiceChip';
import { DraftFailureAlert } from './DraftFailureAlert';
import { RecommendationCard } from './RecommendationCard';
import { useDraftEvents } from './useDraftEvents';

export type TaxonomyOption = { key: string; label: string };
export type Taxonomy = Record<'sector' | 'field' | 'audience' | 'use', TaxonomyOption[]>;
export type MonthOption = { value: string; label: string };

type Props = {
  lang: Lang;
  taxonomy: Taxonomy;
  months: MonthOption[];
  initial: {
    selections: Selections;
    startMonth: string;
    events: CalendarEventView[];
  };
};

const SAVE_DELAY_MS = 500;
const PAGE_SIZE = 12;
const toggleIn = (list: string[], key: string) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);

export function PlanBuilder({ lang, taxonomy, months, initial }: Props) {
  const [sel, setSel] = useState(initial.selections);
  const [startMonth, setStartMonth] = useState(initial.startMonth);
  const [recs, setRecs] = useState<Recommendation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const draft = useDraftEvents(initial.events);

  const latest = useRef({ sel, startMonth });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirty = useRef(false);

  const save = async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    dirty.current = false;
    const { sel: selections, startMonth: month } = latest.current;
    await fetch('/api/draft', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ selections, startMonth: month }),
    }).catch(() => {});
  };

  const change = (nextSel: Selections, nextMonth: string) => {
    setSel(nextSel);
    setStartMonth(nextMonth);
    latest.current = { sel: nextSel, startMonth: nextMonth };
    dirty.current = true;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(save, SAVE_DELAY_MS);
  };

  // Flush a pending save if the visitor leaves within the debounce window.
  useEffect(() => {
    const flush = () => {
      if (!dirty.current) return;
      const { sel: selections, startMonth: month } = latest.current;
      fetch('/api/draft', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ selections, startMonth: month }),
        keepalive: true,
      }).catch(() => {});
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, []);

  const recommend = async () => {
    setLoading(true);
    setFailed(false);
    try {
      await save();
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ selections: sel, startMonth }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setRecs((await res.json()).items);
      setVisible(PAGE_SIZE);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  // Returning visitors with saved choices see their suggestions straight away.
  const autoRan = useRef(false);
  useEffect(() => {
    if (autoRan.current) return;
    autoRan.current = true;
    if (initial.selections.sector || initial.selections.fields.length) void recommend();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const highNotAdded = (recs ?? []).filter((r) => r.band === 'high' && !draft.has(r.eventId));
  const hasHigh = (recs ?? []).some((r) => r.band === 'high');

  const answered = [Boolean(sel.sector), sel.fields.length > 0, sel.audiences.length > 0, sel.uses.length > 0];
  const answeredCount = answered.filter(Boolean).length;

  /** One step: a giant outlined numeral in the start rail that fills solid purple once the step is answered. */
  const step = (n: number, title: string, hint: string, children: React.ReactNode) => (
    <fieldset className="relative flex min-w-0 flex-col gap-5 border-t border-line py-8 ps-16 first:border-t-0 md:py-10 md:ps-40">
      <span
        aria-hidden
        data-filled={answered[n - 1]}
        className="rz-outline tabular absolute start-0 top-7 font-display text-[56px] leading-[0.85] font-black md:top-8 md:text-[128px]"
      >
        {n}
      </span>
      <legend className="contents">
        <span className="flex flex-col gap-1">
          <span className="font-display text-xl leading-snug font-extrabold text-ink md:text-2xl">{title}</span>
          {hint && <span className="font-label text-sm text-muted">{hint}</span>}
        </span>
      </legend>
      {children}
    </fieldset>
  );

  const chips = (group: 'field' | 'audience' | 'use', selKey: 'fields' | 'audiences' | 'uses') => (
    <div className="flex flex-wrap gap-2">
      {taxonomy[group].map((o) => (
        <ChoiceChip
          key={o.key}
          id={o.key}
          testId={`chip-${o.key}`}
          label={o.label}
          selected={sel[selKey].includes(o.key)}
          onToggle={() => change({ ...sel, [selKey]: toggleIn(sel[selKey], o.key) }, startMonth)}
        />
      ))}
    </div>
  );

  return (
    <>
      <section aria-labelledby="plan-title" className="flex flex-col">
        <header className="flex flex-col gap-3 pb-6 md:flex-row md:items-end md:justify-between md:gap-8">
          <h2
            id="plan-title"
            className="max-w-[14ch] font-display text-[40px] leading-[1.05] font-black text-ink md:text-[56px]"
          >
            {t(lang, 'plan.title')}
          </h2>
          <p className="tabular font-label text-sm font-medium text-muted md:pb-2">
            {t(lang, 'plan.progress').replace('{n}', String(answeredCount))}
          </p>
        </header>
        <div aria-hidden className="h-[3px] bg-line">
          <div
            className="h-full bg-accent transition-[width] duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ width: `${answeredCount * 25}%` }}
          />
        </div>
        <div className="flex flex-col">
          {step(
            1,
            t(lang, 'plan.step.sector'),
            '',
            <div className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 lg:grid-cols-4">
              {taxonomy.sector.map((o) => (
                <ChoiceChip
                  key={o.key}
                  id={o.key}
                  testId={`sector-${o.key}`}
                  variant="card"
                  label={o.label}
                  selected={sel.sector === o.key}
                  onToggle={() => change({ ...sel, sector: sel.sector === o.key ? null : o.key }, startMonth)}
                />
              ))}
            </div>,
          )}
          {step(2, t(lang, 'plan.step.field'), t(lang, 'plan.hint.multi'), chips('field', 'fields'))}
          {step(
            3,
            t(lang, 'plan.step.audience'),
            `${t(lang, 'plan.hint.multi')} · ${t(lang, 'plan.hint.optional')}`,
            chips('audience', 'audiences'),
          )}
          {step(
            4,
            t(lang, 'plan.step.use'),
            `${t(lang, 'plan.hint.multi')} · ${t(lang, 'plan.hint.optional')}`,
            chips('use', 'uses'),
          )}
        </div>

        <div className="flex flex-col gap-4 rounded-panel bg-bg-subtle p-5 sm:flex-row sm:items-end sm:justify-between md:ms-40 md:p-6">
          <Field id="start-month" label={t(lang, 'plan.startMonth')} className="sm:w-72">
            <select
              id="start-month"
              data-testid="start-month"
              value={startMonth}
              onChange={(e) => change(sel, e.target.value)}
              className={inputClass}
            >
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </Field>
          <Button data-testid="recommend-btn" size="lg" onClick={recommend} loading={loading} className="sm:min-w-60">
            {t(lang, loading ? 'plan.recommending' : 'plan.recommend')}
          </Button>
        </div>
      </section>

      {failed && (
        <Alert tone="danger" className="mt-6">
          {t(lang, 'plan.results.error')}
        </Alert>
      )}

      {recs && (
        <section className="mt-20" aria-live="polite" aria-labelledby="results-title" data-testid="results">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="results-title"
              className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-[32px] leading-tight font-black text-ink md:text-[40px]"
            >
              {t(lang, 'plan.results.title')}
              <span className="tabular font-label text-sm font-medium text-muted">
                {recs.length} {t(lang, 'plan.results.count')}
              </span>
            </h2>
            <Button
              variant="secondary"
              data-testid="add-high"
              disabled={highNotAdded.length === 0}
              onClick={() => draft.add(highNotAdded.map((r) => r.eventId))}
            >
              {t(lang, hasHigh ? 'plan.addAllHigh' : 'plan.addAllHigh.none')}
            </Button>
          </div>
          {recs.length === 0 ? (
            <p className="border-t-2 border-ink py-8 text-muted">{t(lang, 'plan.results.empty')}</p>
          ) : (
            <ol className="border-t-2 border-ink">
              {recs.slice(0, visible).map((r, i) => (
                <li key={r.eventId}>
                  <RecommendationCard
                    rec={r}
                    rank={i + 1}
                    lang={lang}
                    added={draft.has(r.eventId)}
                    busy={draft.isBusy(r.eventId)}
                    onToggle={() => (draft.has(r.eventId) ? draft.remove(r.eventId) : draft.add([r.eventId]))}
                  />
                </li>
              ))}
            </ol>
          )}
          {recs.length > visible && (
            <div className="mt-8 flex justify-center">
              <Button variant="secondary" data-testid="show-more" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                {t(lang, 'plan.showMore')}
              </Button>
            </div>
          )}
        </section>
      )}

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-2 px-3 md:bottom-4">
        {draft.failure && (
          <div className="pointer-events-auto w-full max-w-[560px]">
            <DraftFailureAlert lang={lang} failure={draft.failure} onDismiss={draft.clearFailure} testId="plan-error" />
          </div>
        )}
        {draft.count > 0 && (
          <div
            data-plan-bar
            className="rz-band pointer-events-auto flex w-full max-w-[560px] items-center justify-between gap-3 rounded-panel py-2 ps-5 pe-2 shadow-paper"
          >
            <p className="flex items-baseline gap-2 font-label text-sm text-on-brand-muted" data-testid="plan-bar">
              <span
                data-testid="plan-count"
                className="tabular font-display text-[26px] leading-none font-extrabold text-white"
              >
                {draft.count}
              </span>{' '}
              {t(lang, 'plan.bar.suffix')}
            </p>
            <Link href="/calendar" data-testid="plan-bar-link" className={cx(buttonClass('inverse', 'sm'), 'shrink-0')}>
              {t(lang, 'plan.bar.open')}
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
