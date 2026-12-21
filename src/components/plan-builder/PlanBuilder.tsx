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
  initial: { selections: Selections; startMonth: string; events: CalendarEventView[] };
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

  const step = (n: number, title: string, hint: string, children: React.ReactNode) => (
    <fieldset className="flex flex-col gap-4 py-8 first:pt-0 last:pb-0">
      <legend className="contents">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span
            aria-hidden
            className="tabular flex size-7 shrink-0 items-center justify-center rounded-tag border border-ink font-display text-sm font-semibold text-ink"
          >
            {n}
          </span>
          <span className="font-display text-lg font-semibold text-ink md:text-xl">{title}</span>
          {hint && <span className="text-sm text-muted">{hint}</span>}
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

  const comma = lang === 'ar' ? '، ' : ', ';
  const labelOf = (group: keyof Taxonomy, key: string) => taxonomy[group].find((o) => o.key === key)?.label ?? key;
  const summary = (group: 'field' | 'audience' | 'use', selKey: 'fields' | 'audiences' | 'uses') => {
    const list = sel[selKey];
    if (!list.length) return <span className="text-muted">{t(lang, 'proof.ticket.none')}</span>;
    if (list.length <= 2) return list.map((k) => labelOf(group, k)).join(comma);
    return t(lang, 'proof.ticket.count').replace('{n}', String(list.length));
  };
  const ticketRows: { label: string; value: React.ReactNode }[] = [
    {
      label: t(lang, 'proof.ticket.sector'),
      value: sel.sector ? labelOf('sector', sel.sector) : <span className="text-muted">{t(lang, 'proof.ticket.none')}</span>,
    },
    { label: t(lang, 'proof.ticket.fields'), value: summary('field', 'fields') },
    { label: t(lang, 'proof.ticket.audiences'), value: summary('audience', 'audiences') },
    { label: t(lang, 'proof.ticket.uses'), value: summary('use', 'uses') },
  ];

  return (
    <>
      <section className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
        <div className="crop border border-line bg-surface px-5 py-8 md:px-9 md:py-10">
          <div className="flex flex-col divide-y divide-line">
            {step(
              1,
              t(lang, 'plan.step.sector'),
              '',
              <div className="grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2">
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
              `${t(lang, 'plan.hint.multi')}${comma}${t(lang, 'plan.hint.optional')}`,
              chips('audience', 'audiences'),
            )}
            {step(
              4,
              t(lang, 'plan.step.use'),
              `${t(lang, 'plan.hint.multi')}${comma}${t(lang, 'plan.hint.optional')}`,
              chips('use', 'uses'),
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-6 border border-ink bg-surface p-5 md:p-6 lg:sticky lg:top-24">
          <h2 className="hidden font-display text-base font-semibold text-ink lg:block">{t(lang, 'proof.ticket.title')}</h2>
          <dl className="-mt-2 hidden flex-col lg:flex divide-y divide-dashed divide-line-strong text-sm">
            {ticketRows.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="shrink-0 text-muted">{r.label}</dt>
                <dd className="m-0 min-w-0 text-end font-medium text-ink">{r.value}</dd>
              </div>
            ))}
          </dl>
          <Field id="start-month" label={t(lang, 'plan.startMonth')}>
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
          <div className="flex flex-col gap-3">
            <Button data-testid="recommend-btn" onClick={recommend} loading={loading} className="min-h-12 w-full text-base">
              {t(lang, loading ? 'plan.recommending' : 'plan.recommend')}
            </Button>
            <p className="text-xs leading-relaxed text-muted">{t(lang, 'proof.ticket.hint')}</p>
          </div>
        </aside>
      </section>

      {failed && (
        <Alert tone="danger" className="mt-6">
          {t(lang, 'plan.results.error')}
        </Alert>
      )}

      {recs && (
        <section className="mt-16 scroll-mt-24" aria-live="polite" data-testid="results">
          <div className="mb-8 flex flex-col gap-4 border-b border-line-strong pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-2">
              <h2 className="flex flex-wrap items-baseline gap-x-3 font-display text-2xl font-bold text-ink md:text-[32px]">
                {t(lang, 'plan.results.title')}
                <span className="tabular font-sans text-sm font-normal text-muted">
                  {recs.length} {t(lang, 'plan.results.count')}
                </span>
              </h2>
              <p className="max-w-xl text-[15px] leading-relaxed text-muted">{t(lang, 'proof.results.lead')}</p>
            </div>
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
            <p className="border border-dashed border-line-strong bg-surface px-5 py-8 text-center text-muted">
              {t(lang, 'plan.results.empty')}
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {recs.slice(0, visible).map((r) => (
                <RecommendationCard
                  key={r.eventId}
                  rec={r}
                  lang={lang}
                  added={draft.has(r.eventId)}
                  busy={draft.isBusy(r.eventId)}
                  onToggle={() => (draft.has(r.eventId) ? draft.remove(r.eventId) : draft.add([r.eventId]))}
                />
              ))}
            </div>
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
            className="pointer-events-auto flex w-full max-w-[560px] items-center justify-between gap-3 rounded-card bg-ink py-2 ps-5 pe-2 text-white shadow-[0_18px_40px_-16px_rgb(29_20_40/0.6)]"
          >
            <p className="text-sm text-white/85" data-testid="plan-bar">
              <span data-testid="plan-count" className="tabular font-display text-base font-semibold text-white">
                {draft.count}
              </span>{' '}
              {t(lang, 'plan.bar.suffix')}
            </p>
            <Link
              href="/calendar"
              data-testid="plan-bar-link"
              className={cx(buttonClass('primary', 'sm'), 'shrink-0 bg-white! text-ink! hover:bg-brand-soft! focus-visible:outline-white!')}
            >
              {t(lang, 'plan.bar.open')}
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
