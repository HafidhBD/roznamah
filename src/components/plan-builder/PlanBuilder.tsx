'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, buttonClass, cx, Field, focusRing, inputClass } from '@/components/ui';
import { t, type Lang } from '@/i18n/core';
import type { CalendarEventView } from '@/lib/draft';
import type { Recommendation, Selections } from '@/lib/recommend';
import { ChoiceChip } from './ChoiceChip';
import { DraftFailureAlert } from './DraftFailureAlert';
import { RecommendationCard } from './RecommendationCard';
import { useDraftEvents } from './useDraftEvents';
import { YearRibbon } from '@/components/site/YearRibbon';
import { yearMonths } from '@/components/site/year';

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

export function PlanBuilder({ lang, taxonomy, months: monthsOptions, initial }: Props) {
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
      setOpen(new Set());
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

  // The year the suggestions are laid along, and each suggestion's month in it.
  const months = useMemo(() => yearMonths(startMonth, lang), [startMonth, lang]);
  const monthOf = (r: Recommendation) => r.occurrences[0]?.start.slice(0, 7) ?? '';
  // Paging stays in score order (the best suggestions first), but every month with suggestions has its
  // section, its badge counts all of them (as the ribbon does), and a month can be opened in place.
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const all = recs ?? [];
  const groups = months
    .map((m) => {
      const inMonth = all.filter((r) => monthOf(r) === m.key);
      const items = inMonth.filter((r) => open.has(m.key) || all.indexOf(r) < visible);
      return { month: m, total: inMonth.length, items, hidden: inMonth.length - items.length };
    })
    .filter((g) => g.total > 0);
  const openMonth = (key: string) => setOpen((o) => new Set(o).add(key));
  const ribbon = months.map((m) => {
    const inMonth = (recs ?? []).filter((r) => monthOf(r) === m.key);
    const added = inMonth.filter((r) => draft.has(r.eventId)).length;
    return {
      key: m.key,
      short: m.short,
      label: `${m.long} ${m.year}`,
      added,
      offered: inMonth.length - added,
    };
  });
  const planMonths = new Set(draft.events.flatMap((e) => e.occurrences.map((o) => o.start.slice(0, 7))));

  // Picking a month on the ribbon reveals its suggestions (past the current page if needed) and scrolls there.
  const [jump, setJump] = useState<string | null>(null);
  const pickMonth = (key: string) => {
    if (!all.some((r) => monthOf(r) === key)) return;
    openMonth(key);
    setJump(`rec-month-${key}`);
  };
  // "Show more" reveals the next suggestions by score; the first one it reveals (in year order) is
  // brought into view, so nothing appears silently in a month above the button.
  const showMore = () => {
    const next = all.slice(visible, visible + PAGE_SIZE).filter((r) => !open.has(monthOf(r)));
    const first = months.flatMap((m) => next.filter((r) => monthOf(r) === m.key))[0];
    setVisible((v) => v + PAGE_SIZE);
    if (first) setJump(`rec-${first.eventId}`);
  };
  useEffect(() => {
    if (!jump) return;
    const el = document.getElementById(jump);
    el?.scrollIntoView({ block: jump.startsWith('rec-month-') ? 'start' : 'center' });
    setJump(null);
  }, [jump, visible, open]);

  const step = (n: number, title: string, hint: string, children: React.ReactNode) => (
    <fieldset className="flex flex-col gap-4 py-7 first:pt-0">
      <legend className="contents">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span
            aria-hidden
            className="tabular flex size-7 shrink-0 items-center justify-center rounded-full bg-lav font-display text-sm font-semibold text-brand"
          >
            {n}
          </span>
          <span className="font-display text-lg font-semibold text-ink">{title}</span>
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
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-12">
        <div className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start lg:pt-2">
          <h2 className="font-display text-[28px] leading-tight font-bold text-ink md:text-[34px]">
            {t(lang, 'plan.section.title')}
          </h2>
          <p className="text-[16px] leading-relaxed text-muted">{t(lang, 'plan.section.body')}</p>
        </div>
        <section className="flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-5 md:p-8">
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

          <div className="-mx-5 -mb-5 mt-2 flex flex-col gap-4 rounded-b-2xl bg-lav px-5 py-5 sm:flex-row sm:items-end sm:justify-between md:-mx-8 md:-mb-8 md:px-8 md:py-6">
            <Field id="start-month" label={t(lang, 'plan.startMonth')} className="sm:w-72">
              <select
                id="start-month"
                data-testid="start-month"
                value={startMonth}
                onChange={(e) => change(sel, e.target.value)}
                className={inputClass}
              >
                {monthsOptions.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </Field>
            <Button
              data-testid="recommend-btn"
              onClick={recommend}
              loading={loading}
              className="min-h-12 text-base sm:min-w-60"
            >
              {t(lang, loading ? 'plan.recommending' : 'plan.recommend')}
            </Button>
          </div>
        </section>
      </div>

      {failed && (
        <Alert tone="danger" className="mt-6">
          {t(lang, 'plan.results.error')}
        </Alert>
      )}

      {recs && (
        <section className="mt-16 flex flex-col gap-6" aria-live="polite" data-testid="results">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-1">
              <h2 className="flex flex-wrap items-baseline gap-x-3 font-display text-[28px] leading-tight font-bold text-ink">
                {t(lang, 'plan.results.title')}
                <span className="tabular font-sans text-[15px] font-normal text-muted">
                  {recs.length} {t(lang, 'plan.results.count')}
                </span>
              </h2>
              {recs.length > 0 && <p className="text-[15px] text-muted">{t(lang, 'plan.ribbon.hint')}</p>}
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
            <p className="rounded-2xl bg-lav px-5 py-8 text-center text-[15px] text-muted">
              {t(lang, 'plan.results.empty')}
            </p>
          ) : (
            <>
              <div className="z-10 bg-surface py-2 md:sticky md:top-16">
                <YearRibbon label={t(lang, 'plan.ribbon.label')} months={ribbon} onPick={pickMonth} />
                <p className="mt-2 flex items-center justify-end gap-4 text-[13px] text-muted">
                  <span className="flex items-center gap-1.5">
                    <span aria-hidden className="size-[7px] rounded-full bg-brand" />
                    {t(lang, 'plan.ribbon.added')}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span aria-hidden className="size-[7px] rounded-full shadow-[inset_0_0_0_1.4px_var(--brand)]" />
                    {t(lang, 'plan.ribbon.suggested')}
                  </span>
                </p>
              </div>
              <div className="flex flex-col gap-10">
                {groups.map(({ month, items, total, hidden }) => (
                  <section
                    key={month.key}
                    id={`rec-month-${month.key}`}
                    aria-labelledby={`rec-month-${month.key}-title`}
                    className="flex scroll-mt-48 flex-col gap-3"
                  >
                    <header className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                      <h3
                        id={`rec-month-${month.key}-title`}
                        className="font-display text-xl font-semibold text-ink md:text-[22px]"
                      >
                        {month.long} {month.year}
                      </h3>
                      <span className="text-sm text-muted">{month.hijri}</span>
                      <span className="tabular rounded-full bg-lav px-2.5 py-0.5 text-[13px] font-semibold text-brand">
                        {total}
                      </span>
                    </header>
                    <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                      {items.map((r) => (
                        <li key={r.eventId} id={`rec-${r.eventId}`} className="scroll-mt-48">
                          <RecommendationCard
                            rec={r}
                            lang={lang}
                            added={draft.has(r.eventId)}
                            busy={draft.isBusy(r.eventId)}
                            onToggle={() =>
                              draft.has(r.eventId) ? draft.remove(r.eventId) : draft.add([r.eventId])
                            }
                          />
                        </li>
                      ))}
                      {hidden > 0 && (
                        <li>
                          <button
                            type="button"
                            onClick={() => openMonth(month.key)}
                            className={cx(
                              'flex min-h-12 w-full items-center justify-center gap-2 bg-lav/50 px-4 text-[15px] font-semibold text-brand transition-colors duration-200 hover:bg-lav',
                              focusRing,
                              '-outline-offset-2',
                            )}
                          >
                            <span aria-hidden className="flex gap-[3px]">
                              {Array.from({ length: Math.min(hidden, 6) }, (_, i) => (
                                <span key={i} className="size-[6px] rounded-full shadow-[inset_0_0_0_1.4px_var(--brand)]" />
                              ))}
                            </span>
                            {t(lang, 'plan.month.more').replace('{n}', String(hidden))}
                          </button>
                        </li>
                      )}
                    </ul>
                  </section>
                ))}
              </div>
            </>
          )}
          {all.some((r, i) => i >= visible && !open.has(monthOf(r))) && (
            <div className="mt-2 flex justify-center">
              <Button variant="secondary" data-testid="show-more" onClick={showMore}>
                {t(lang, 'plan.showMore')}
              </Button>
            </div>
          )}
        </section>
      )}

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-2 px-3 md:bottom-4">
        {draft.failure && (
          <div className="pointer-events-auto w-full max-w-[600px]">
            <DraftFailureAlert lang={lang} failure={draft.failure} onDismiss={draft.clearFailure} testId="plan-error" />
          </div>
        )}
        {draft.count > 0 && (
          <div
            data-plan-bar
            className="pointer-events-auto flex w-full max-w-[600px] items-center justify-between gap-3 rounded-full border border-line bg-surface py-2 ps-5 pe-2 shadow-float"
          >
            <div className="flex min-w-0 items-center gap-3">
              <p className="text-sm whitespace-nowrap text-ink" data-testid="plan-bar">
                <span data-testid="plan-count" className="tabular font-display text-base font-semibold text-brand">
                  {draft.count}
                </span>{' '}
                {t(lang, 'plan.bar.suffix')}
              </p>
              <span
                role="img"
                aria-label={t(lang, 'plan.bar.months')}
                className="hidden h-2.5 w-36 shrink-0 grid-cols-12 gap-[2px] overflow-hidden rounded-full bg-lav p-[2px] min-[420px]:grid"
              >
                {months.map((m) => (
                  <span
                    key={m.key}
                    className={cx(
                      'rounded-full transition-colors duration-300',
                      planMonths.has(m.key) ? 'bg-today' : 'bg-transparent',
                    )}
                  />
                ))}
              </span>
            </div>
            <Link href="/calendar" data-testid="plan-bar-link" className={cx(buttonClass('primary', 'sm'), 'shrink-0')}>
              {t(lang, 'plan.bar.open')}
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
