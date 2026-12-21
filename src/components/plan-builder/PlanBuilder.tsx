'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, buttonClass, cx, Field, inputClass } from '@/components/ui';
import { t, type Lang } from '@/i18n/core';
import type { Design } from '@/lib/design';
import type { CalendarEventView } from '@/lib/draft';
import type { Recommendation, Selections } from '@/lib/recommend';
import { assembleSnapshot } from '@/lib/snapshot-core';
import { ChoiceChip } from './ChoiceChip';
import { DraftFailureAlert } from './DraftFailureAlert';
import { LiveProof, ProofPage, type ProofMark } from './LiveProof';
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
  /** The visitor's design (or the Waves palette on a first visit) and logo, for the live proof. */
  design: Design;
  logoUrl: string | null;
  /** National occasions the proof shows until the visitor's plan holds an occasion of its own. */
  sample: CalendarEventView[];
};

const SAVE_DELAY_MS = 500;
const PAGE_SIZE = 12;
const toggleIn = (list: string[], key: string) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);

export function PlanBuilder({ lang, taxonomy, months, initial, design, logoUrl, sample }: Props) {
  const [sel, setSel] = useState(initial.selections);
  const [startMonth, setStartMonth] = useState(initial.startMonth);
  const [recs, setRecs] = useState<Recommendation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const draft = useDraftEvents(initial.events);

  // The live proof: the same snapshot the print route renders, assembled here from the current draft.
  const snapshot = useMemo(
    () => assembleSnapshot(design, startMonth, draft.events.length ? draft.events : sample, logoUrl),
    [design, startMonth, draft.events, sample, logoUrl],
  );
  const firstBusy = Math.max(
    0,
    snapshot.months.findIndex((m) => Object.keys(m.events).length > 0),
  );
  const [focus, setFocus] = useState<number | null>(null);
  const [mark, setMark] = useState<ProofMark | null>(null);
  const proofMonth = Math.min(focus ?? firstBusy, snapshot.months.length - 1);

  // When an occasion is added, turn the proof to its month and mark its day.
  const seen = useRef(new Set(initial.events.map((e) => e.id)));
  useEffect(() => {
    const fresh = draft.events.filter((e) => !seen.current.has(e.id));
    seen.current = new Set(draft.events.map((e) => e.id));
    const y0 = Number(startMonth.slice(0, 4));
    const m0 = Number(startMonth.slice(5, 7)) - 1;
    const hits = fresh
      .flatMap((e) => e.occurrences.map((o) => o.start))
      .map((iso) => ({
        iso,
        i: (Number(iso.slice(0, 4)) - y0) * 12 + Number(iso.slice(5, 7)) - 1 - m0,
      }))
      .filter((h) => h.i >= 0 && h.i < 12)
      .sort((a, b) => a.iso.localeCompare(b.iso));
    if (!hits.length) return;
    setFocus(hits[0].i);
    setMark({ iso: hits[0].iso, key: Date.now() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.events]);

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
    <fieldset className="flex flex-col gap-4 py-7 first:pt-0">
      <legend className="contents">
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span
            aria-hidden
            className="tabular flex size-7 shrink-0 translate-y-[3px] items-center justify-center self-start rounded-md border border-line-strong text-[13px] font-semibold text-brand"
          >
            {n}
          </span>
          <span className="font-display text-[17px] font-semibold text-ink">{title}</span>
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

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-14">
      <div className="flex min-w-0 flex-col">
        <section className="rz-lay flex flex-col rounded-[3px] bg-white p-5 shadow-paper md:p-8">
          <div className="flex flex-col divide-y divide-line">
            {step(
              1,
              t(lang, 'plan.step.sector'),
              '',
              <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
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

          <div className="flex flex-col gap-4 border-t border-line pt-7 sm:flex-row sm:items-end sm:justify-between">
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
            <Button data-testid="recommend-btn" onClick={recommend} loading={loading} className="sm:min-w-56">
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
          <section className="mt-12" aria-live="polite" data-testid="results">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="flex flex-wrap items-baseline gap-x-3 font-display text-2xl font-bold text-ink">
                {t(lang, 'plan.results.title')}
                <span className="tabular font-sans text-sm font-normal text-muted">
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
              <p className="rounded-lg border border-dashed border-line-strong bg-white/60 px-5 py-8 text-center text-muted">
                {t(lang, 'plan.results.empty')}
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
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
      </div>

      <aside className="sticky top-24 hidden lg:block">
        <LiveProof lang={lang} snapshot={snapshot} month={proofMonth} onMonth={setFocus} mark={mark} />
      </aside>

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-2 px-3 md:bottom-4">
        {draft.failure && (
          <div className="pointer-events-auto w-full max-w-[560px]">
            <DraftFailureAlert lang={lang} failure={draft.failure} onDismiss={draft.clearFailure} testId="plan-error" />
          </div>
        )}
        {draft.count > 0 && (
          <div
            data-plan-bar
            className="rz-lay pointer-events-auto flex w-full max-w-[560px] items-center justify-between gap-3 rounded-lg border border-line bg-white py-2 ps-2 pe-2 shadow-raised lg:ps-5"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden
                className="shrink-0 rounded-[2px] shadow-[0_1px_2px_rgb(26_21_35/0.18)] ring-1 ring-black/5 lg:hidden"
              >
                <ProofPage snapshot={snapshot} month={proofMonth} scale={0.05} className="rounded-[2px]" />
              </span>
              <p className="text-sm text-ink" data-testid="plan-bar">
                <span data-testid="plan-count" className="tabular font-semibold text-brand">
                  {draft.count}
                </span>{' '}
                {t(lang, 'plan.bar.suffix')}
              </p>
            </span>
            <Link href="/calendar" data-testid="plan-bar-link" className={cx(buttonClass('primary', 'sm'), 'shrink-0')}>
              {t(lang, 'plan.bar.open')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
