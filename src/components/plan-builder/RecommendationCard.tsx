'use client';

import { Badge, buttonClass, cx } from '@/components/ui';
import { formatHijri } from '@/lib/dates/hijri';
import { t, type Lang, type MessageKey } from '@/i18n/core';
import type { Recommendation } from '@/lib/recommend';

type Props = {
  rec: Recommendation;
  lang: Lang;
  added: boolean;
  busy: boolean;
  onToggle: () => void;
};

const parse = (iso: string) => new Date(`${iso}T12:00:00Z`);

function formatGregorian(iso: string, lang: Lang) {
  const locale = lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB';
  return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(
    parse(iso),
  );
}

const Check = () => (
  <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
    <path
      d="m3.5 8.5 3 3 6-7"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const Plus = () => (
  <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
    <path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

function dayAndMonth(iso: string, lang: Lang) {
  const locale = lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB';
  const d = parse(iso);
  return {
    day: d.getUTCDate(),
    month: new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'short' }).format(d),
  };
}

/**
 * One suggestion as a proof-list row: the date set large at the start (the thing a planner scans
 * for), the occasion and why it was suggested in the middle, the fit and the add action at the end.
 */
export function RecommendationCard({ rec, lang, added, busy, onToggle }: Props) {
  const title = lang === 'en' ? rec.titleEn : rec.titleAr;
  const first = rec.occurrences[0];
  const dm = first ? dayAndMonth(first.start, lang) : null;
  return (
    <article
      data-testid="rec-card"
      className={cx(
        'grid grid-cols-[64px_minmax(0,1fr)] gap-x-4 gap-y-4 border border-s-[3px] bg-surface p-4 transition-colors duration-150 sm:grid-cols-[76px_minmax(0,1fr)_auto] sm:gap-x-6 sm:p-5',
        added ? 'border-line border-s-brand bg-[color-mix(in_srgb,var(--brand-soft)_55%,white)]' : 'border-line',
      )}
    >
      {dm && (
        <div aria-hidden className="flex flex-col items-center justify-start border-e border-line pe-4 text-center sm:pe-6">
          <span className="tabular font-display text-[30px] leading-none font-bold text-ink sm:text-[34px]">{dm.day}</span>
          <span className="mt-1.5 text-xs font-medium text-muted">{dm.month}</span>
        </div>
      )}

      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <span data-testid="rec-kind" className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ background: rec.color ?? 'var(--brand)' }}
            />
            {t(lang, `doc.kind.${rec.kind}` as MessageKey)}
          </span>
          <h3 className="font-display text-[17px] leading-snug font-semibold text-ink md:text-lg">{title}</h3>
        </div>

        <ul className="flex flex-col gap-1.5">
          {rec.occurrences.map((o) => {
            const range = o.end !== o.start;
            return (
              <li key={o.start} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-sm font-medium text-ink">
                  {formatGregorian(o.start, lang)}
                  {range ? ` – ${formatGregorian(o.end, lang)}` : ''}
                </span>
                <span className="text-[13px] text-muted">
                  {t(lang, 'plan.hijri')}: {formatHijri(parse(o.start), lang)}
                </span>
                <Badge testId="rec-status" tone={o.status === 'confirmed' ? 'success' : 'warning'}>
                  {t(lang, o.status === 'confirmed' ? 'plan.status.confirmed' : 'plan.status.estimated')}
                </Badge>
              </li>
            );
          })}
        </ul>

        <ul data-testid="rec-reasons" className="flex flex-wrap gap-1.5">
          {rec.reasons.map((r) => (
            <li key={r.ar} className="rounded-tag border border-line bg-bg-subtle px-2 py-0.5 text-xs text-muted">
              {lang === 'en' ? r.en : r.ar}
            </li>
          ))}
        </ul>
      </div>

      <div className="col-span-2 flex items-center justify-between gap-4 border-t border-dashed border-line-strong pt-3 sm:col-span-1 sm:w-40 sm:flex-col sm:items-stretch sm:justify-start sm:border-t-0 sm:border-s sm:ps-6 sm:pt-0">
        <button
          type="button"
          data-testid="rec-toggle"
          aria-pressed={added}
          disabled={busy}
          onClick={onToggle}
          title={added ? t(lang, 'plan.remove') : undefined}
          className={cx(buttonClass(added ? 'ghost' : 'secondary', 'sm'), 'order-2 shrink-0 sm:order-1')}
        >
          {added ? <Check /> : <Plus />}
          {t(lang, added ? 'plan.added' : 'plan.add')}
        </button>
        <div className="order-1 flex min-w-0 flex-1 flex-col gap-1.5 sm:order-2 sm:flex-none" data-testid="rec-fit">
          <span className="flex items-baseline justify-between gap-2 text-xs text-muted">
            {t(lang, 'plan.score')}
            <span data-testid="rec-score" className="tabular font-display text-sm font-semibold text-ink">
              {rec.score}
            </span>
          </span>
          <span
            className="block h-1 overflow-hidden bg-line"
            role="meter"
            aria-label={t(lang, 'plan.score')}
            aria-valuenow={rec.score}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span className="block h-full bg-brand" style={{ width: `${rec.score}%` }} />
          </span>
        </div>
      </div>
    </article>
  );
}
