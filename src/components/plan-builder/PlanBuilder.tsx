'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Alert, Button, buttonClass, Container, cx } from '@/components/ui';
import { JourneyBar, JourneyCount } from '@/components/site/JourneyBar';
import { t, tn, type Lang } from '@/i18n/core';
import type { CalendarEventView } from '@/lib/draft';
import type { Recommendation, Selections } from '@/lib/recommend';
import { declined, reconcile, setDeclined } from './declined';
import { DraftFailureAlert } from './DraftFailureAlert';
import { LiveCalendar, previewCount } from './LiveCalendar';
import type { Preview } from './preview';
import { Questions, type AnswerStep } from './Questions';
import { RecommendationList } from './RecommendationList';
import { useDraftEvents } from './useDraftEvents';
import { useLivePreview } from './useLivePreview';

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
    preview: Preview;
  };
};

const SAVE_DELAY_MS = 500;
const toggleIn = (list: string[], key: string) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);

export function PlanBuilder({ lang, taxonomy, months, initial }: Props) {
  const returning = Boolean(initial.selections.sector || initial.selections.fields.length);
  const [sel, setSel] = useState(initial.selections);
  const [startMonth, setStartMonth] = useState(initial.startMonth);
  const [recs, setRecs] = useState<Recommendation[] | null>(null);
  // Saved answers are suggested for straight away (below), so the first paint already says so.
  const [loading, setLoading] = useState(returning);
  const [failed, setFailed] = useState(false);
  /** Pressed «اقترح المناسبات» without a sector and a field to suggest for. */
  const [unanswered, setUnanswered] = useState(false);
  /** Everything suggested was just put in the calendar. */
  const [autoAdded, setAutoAdded] = useState(false);
  const draft = useDraftEvents(initial.events);
  const preview = useLivePreview(lang, initial.preview, sel, startMonth);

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

  const answered = Boolean(sel.sector && sel.fields.length);

  const change = (nextSel: Selections, nextMonth: string) => {
    if (nextSel.sector && nextSel.fields.length) setUnanswered(false);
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

  /** Set when the visitor asked for suggestions, so the page takes them there once they arrive. */
  const goToResults = useRef(false);
  const resultsTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!recs || !goToResults.current) return;
    goToResults.current = false;
    resultsTitle.current?.focus({ preventScroll: true });
    resultsTitle.current?.scrollIntoView();
  }, [recs]);

  /** `fill` (the button, not a returning visit) also puts every suggestion in the calendar. */
  const recommend = async (fill: boolean) => {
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
      const items: Recommendation[] = (await res.json()).items;
      if (fill) {
        const { add, remove } = reconcile({
          before: (recs ?? []).map((r) => r.eventId),
          now: items.map((r) => r.eventId),
          has: draft.has,
          declined: declined(),
        });
        draft.change(add, remove);
        setAutoAdded(items.length > 0);
      }
      setRecs(items);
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
    if (returning) void recommend(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const highNotAdded = (recs ?? []).filter((r) => r.band === 'high' && !draft.has(r.eventId));

  const failure = draft.failure && (
    <DraftFailureAlert lang={lang} failure={draft.failure} onDismiss={draft.clearFailure} testId="plan-error" />
  );

  const many = (key: 'field' | 'audience' | 'use', selKey: 'fields' | 'audiences' | 'uses'): AnswerStep => ({
    key,
    options: taxonomy[key],
    selected: sel[selKey],
    onToggle: (k) => change({ ...sel, [selKey]: toggleIn(sel[selKey], k) }, startMonth),
  });
  const steps: AnswerStep[] = [
    {
      key: 'sector',
      single: true,
      options: taxonomy.sector,
      selected: sel.sector ? [sel.sector] : [],
      onToggle: (k) => change({ ...sel, sector: sel.sector === k ? null : k }, startMonth),
    },
    many('field', 'fields'),
    { ...many('audience', 'audiences'), optional: true },
    { ...many('use', 'uses'), optional: true },
  ];

  return (
    <>
      <section id="plan" aria-labelledby="plan-title" className="rz-plan">
        <Questions lang={lang} steps={steps}>
          <p className="rz-ask__count">{previewCount(lang, preview)}</p>
          <label className="rz-start">
            <span>{t(lang, 'plan.startMonth')}</span>
            <span className="rz-start__field">
              <select
                id="start-month"
                data-testid="start-month"
                value={startMonth}
                onChange={(e) => change(sel, e.target.value)}
              >
                {months.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
              <svg viewBox="0 0 16 16" aria-hidden>
                <path d="m3.5 6 4.5 4.5L12.5 6" />
              </svg>
            </span>
          </label>
          <button
            type="button"
            data-testid="recommend-btn"
            className="rz-glass-btn rz-ask__go"
            disabled={loading}
            aria-busy={loading}
            onClick={() => {
              if (!answered) return setUnanswered(true);
              goToResults.current = true;
              void recommend(true);
            }}
          >
            {t(lang, loading ? 'plan.recommending' : 'plan.recommend')}
          </button>
          {unanswered && (
            <p role="alert" data-testid="plan-need-answers" className="rz-ask__note">
              {t(lang, 'plan.needAnswers')}
            </p>
          )}
        </Questions>
        <LiveCalendar lang={lang} preview={preview} startMonth={startMonth} />
      </section>

      <Container className="py-16 md:py-24">
        {failed && (
          <Alert tone="danger" className="mb-8">
            {t(lang, 'plan.results.error')}
          </Alert>
        )}

        {/* Holds the place of the suggestions while they load, so «/#results» lands on them. */}
        <div id="results" className={cx(loading && !recs && 'min-h-screen')} />
        {!recs && !loading && (
          <div data-testid="results-waiting" className="flex flex-col items-start gap-2">
            <h2 className="font-display text-[28px] leading-tight font-light text-ink md:text-[36px]">
              {t(lang, 'plan.waiting.title')}
            </h2>
            <p className="max-w-[60ch] text-[17px] leading-[1.8] text-muted">{t(lang, 'plan.waiting.body')}</p>
          </div>
        )}
        {recs && (
          <section aria-live="polite" aria-labelledby="results-title" data-testid="results">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <h2
                id="results-title"
                ref={resultsTitle}
                tabIndex={-1}
                className="flex scroll-mt-28 flex-wrap outline-none items-baseline gap-x-3 gap-y-1 font-display text-[32px] leading-tight font-light text-ink md:text-[40px]"
              >
                {t(lang, 'plan.results.title')}
                <span className="tabular font-label text-sm font-medium text-muted">
                  {tn(lang, 'plan.results.count', recs.length)}
                </span>
              </h2>
              {highNotAdded.length > 0 && (
                <Button
                  variant="secondary"
                  data-testid="add-high"
                  onClick={() => draft.add(highNotAdded.map((r) => r.eventId))}
                  className="self-start sm:self-auto"
                >
                  {t(lang, 'plan.addAllHigh')}
                </Button>
              )}
            </div>
            {autoAdded && draft.failure !== 'add' && (
              <Alert tone="info" testId="auto-added" className="mb-6" onDismiss={() => setAutoAdded(false)} dismissLabel={t(lang, 'calendar.err.dismiss')}>
                {t(lang, 'plan.results.autoAdded')}
              </Alert>
            )}
            {recs.length === 0 ? (
              <p className="border-t-2 border-ink py-8 text-muted">{t(lang, 'plan.results.empty')}</p>
            ) : (
              <RecommendationList
                recs={recs}
                lang={lang}
                has={draft.has}
                isBusy={draft.isBusy}
                onAdd={draft.add}
                onRemove={(ids) => {
                  // Emptying the whole list starts it over; it says nothing about each occasion.
                  const all = ids.length === recs.length;
                  if (all) {
                    draft.change([], ids);
                    setDeclined([]);
                  } else draft.remove(ids);
                  setAutoAdded(false);
                }}
              />
            )}
          </section>
        )}
      </Container>

      {draft.count > 0 ? (
        <JourneyBar
          notice={failure}
          next={
            <Link href="/calendar" data-testid="plan-bar-link" className={cx(buttonClass('inverse', 'sm'), 'shrink-0')}>
              {t(lang, 'plan.bar.open')}
            </Link>
          }
        >
          <JourneyCount lang={lang} count={draft.count} testId="plan-bar" />
        </JourneyBar>
      ) : (
        failure && (
          <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 mx-auto w-full max-w-[584px] px-3 md:bottom-4">
            {failure}
          </div>
        )
      )}
    </>
  );
}
