'use client';

import { Badge, buttonClass, cx } from '@/components/ui';
import { formatHijri } from '@/lib/dates/hijri';
import { t, type Lang, type MessageKey } from '@/i18n/core';
import type { Recommendation } from '@/lib/recommend';

type Props = {
  rec: Recommendation;
  /** 1-based position in the ranked list. */
  rank: number;
  lang: Lang;
  added: boolean;
  busy: boolean;
  onToggle: () => void;
};

const parse = (iso: string) => new Date(`${iso}T12:00:00Z`);

function formatGregorian(iso: string, lang: Lang) {
  const locale = lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB';
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parse(iso));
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

/**
 * One line of the ranked index: rank, kind and title, the dates, the fit bar, and the add toggle. Below
 * `lg` the columns stack beside the rank; an added line takes the lavender wash.
 */
export function RecommendationCard({ rec, rank, lang, added, busy, onToggle }: Props) {
  const title = lang === 'en' ? rec.titleEn : rec.titleAr;
  // The kind leads the tag row; a reason that only restates it («مناسبة وطنية») is dropped.
  const reasons = rec.reasons.filter((r) => r.en.toLowerCase() !== `${rec.kind} occasion`);
  return (
    <article
      data-testid="rec-card"
      className={cx(
        'grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-4 border-b border-line px-1 py-6 transition-colors duration-150',
        'md:grid-cols-[3.5rem_minmax(0,1fr)] lg:grid-cols-[4rem_minmax(0,1fr)_15rem_9.5rem_8.5rem] lg:items-start lg:gap-x-6 lg:px-3',
        added && 'bg-brand-wash',
      )}
    >
      <span className="tabular font-display text-[28px] leading-none font-black text-brand md:text-[36px] lg:row-span-1">
        <span className="sr-only">{t(lang, 'plan.results.rank')} </span>
        {rank}
      </span>

      <div className="flex min-w-0 flex-col gap-2">
        <h3 className="font-display text-lg leading-snug font-extrabold text-ink md:text-xl">{title}</h3>
        <ul data-testid="rec-reasons" className="mt-1 flex flex-wrap gap-1.5">
          <li className="flex items-center gap-1.5 rounded-tag border border-line-strong px-2 py-0.5 font-label text-xs font-semibold text-ink">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-[1px]"
              style={{ background: rec.color ?? 'var(--brand)' }}
            />
            <span data-testid="rec-kind">{t(lang, `doc.kind.${rec.kind}` as MessageKey)}</span>
          </li>
          {reasons.map((r) => (
            <li key={r.ar} className="rounded-tag border border-line px-2 py-0.5 text-xs text-muted">
              {lang === 'en' ? r.en : r.ar}
            </li>
          ))}
        </ul>
      </div>

      <ul className="col-start-2 flex flex-col gap-2 lg:col-start-auto">
        {rec.occurrences.map((o) => {
          const range = o.end !== o.start;
          return (
            <li key={o.start} className="flex flex-col gap-0.5">
              <span className="flex flex-wrap items-center gap-2">
                <span className="tabular text-[15px] font-semibold text-ink">
                  {formatGregorian(o.start, lang)}
                  {range ? ` – ${formatGregorian(o.end, lang)}` : ''}
                </span>
                <Badge testId="rec-status" tone={o.status === 'confirmed' ? 'success' : 'warning'}>
                  {t(lang, o.status === 'confirmed' ? 'plan.status.confirmed' : 'plan.status.estimated')}
                </Badge>
              </span>
              <span className="text-[13px] text-muted">
                {t(lang, 'plan.hijri')}: {formatHijri(parse(o.start), lang)}
              </span>
            </li>
          );
        })}
      </ul>

      <div
        className="col-start-2 flex items-center gap-3 lg:col-start-auto lg:flex-col lg:items-stretch lg:gap-2 lg:pt-1"
        data-testid="rec-fit"
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-label text-xs text-muted">{t(lang, 'plan.score')}</span>
          <span
            data-testid="rec-score"
            className="tabular font-display text-base font-extrabold text-ink lg:order-none"
          >
            {rec.score}
          </span>
        </span>
        <span
          className="block h-1.5 min-w-20 flex-1 bg-line lg:flex-none"
          role="meter"
          aria-label={t(lang, 'plan.score')}
          aria-valuenow={rec.score}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span className="block h-full bg-brand" style={{ width: `${rec.score}%` }} />
        </span>
      </div>

      <div className="col-start-2 lg:col-start-auto lg:justify-self-end">
        <button
          type="button"
          data-testid="rec-toggle"
          aria-pressed={added}
          disabled={busy}
          onClick={onToggle}
          title={added ? t(lang, 'plan.remove') : undefined}
          className={cx(buttonClass(added ? 'primary' : 'secondary', 'sm'), 'min-w-28')}
        >
          {added ? <Check /> : <Plus />}
          {t(lang, added ? 'plan.added' : 'plan.add')}
        </button>
      </div>
    </article>
  );
}
