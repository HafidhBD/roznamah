'use client';

import { Badge, buttonClass, cx } from '@/components/ui';
import { formatHijri } from '@/lib/dates/hijri';
import { t, type Lang, type MessageKey } from '@/i18n/core';
import type { Recommendation } from '@/lib/recommend';
import { FIT_DOT } from './fit';

type Props = {
  rec: Recommendation;
  lang: Lang;
  added: boolean;
  busy: boolean;
  onToggle: () => void;
};

const parse = (iso: string) => new Date(`${iso}T12:00:00Z`);

const localeOf = (lang: Lang) => (lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB');
const fmt = (iso: string, lang: Lang, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(localeOf(lang), { timeZone: 'UTC', ...o }).format(parse(iso));
const dayMonth = (iso: string, lang: Lang) => fmt(iso, lang, { day: 'numeric', month: 'long' });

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
 * One suggestion on one line: the day as a large numeral, the title with its kind and why it fits, the
 * Hijri date, the fit, and the add toggle. On phones the fit and the toggle drop below the title. An added
 * line takes the lavender wash.
 */
export function RecommendationCard({ rec, lang, added, busy, onToggle }: Props) {
  const title = lang === 'en' ? rec.titleEn : rec.titleAr;
  // The kind leads the tag row; a reason that only restates it («مناسبة وطنية») is dropped.
  const reasons = rec.reasons.filter((r) => r.en.toLowerCase() !== `${rec.kind} occasion`);
  const [first, ...more] = rec.occurrences;
  const range = first && first.end !== first.start;
  const estimated = rec.occurrences.some((o) => o.status === 'estimated');
  return (
    <article
      data-testid="rec-card"
      className={cx(
        'grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-line px-1 py-4 transition-colors duration-150',
        'sm:grid-cols-[3.75rem_minmax(0,1fr)_auto] sm:items-center sm:gap-x-5 lg:px-3',
        added ? 'bg-brand-wash' : 'hover:bg-bg-subtle',
      )}
    >
      {first && (
        <div className="flex flex-col items-center self-start leading-none sm:self-center">
          <span className="tabular font-display text-[28px] font-black text-brand md:text-[32px]">
            {fmt(first.start, lang, { day: 'numeric' })}
          </span>
          <span className="mt-1 font-label text-[11px] font-semibold text-muted">
            {fmt(first.start, lang, { weekday: 'short' })}
          </span>
        </div>
      )}

      <div className="flex min-w-0 flex-col gap-1.5">
        <h4 className="font-display text-base leading-snug font-extrabold text-ink md:text-lg">{title}</h4>
        <ul data-testid="rec-reasons" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
          <li className="flex items-center gap-1.5 font-label font-semibold text-ink">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-[1px]"
              style={{ background: rec.color ?? 'var(--brand)' }}
            />
            <span data-testid="rec-kind">{t(lang, `doc.kind.${rec.kind}` as MessageKey)}</span>
          </li>
          {reasons.map((r) => (
            <li key={r.ar} className="before:me-2 before:text-line-strong before:content-['·']">
              {lang === 'en' ? r.en : r.ar}
            </li>
          ))}
        </ul>
        {first && (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
            <span className="tabular text-ink">
              {dayMonth(first.start, lang)}
              {range ? ` – ${dayMonth(first.end, lang)}` : ''}
            </span>
            <span aria-hidden className="text-line-strong">
              ·
            </span>
            <span>{formatHijri(parse(first.start), lang)}</span>
            {more.length > 0 && (
              <>
                <span aria-hidden className="text-line-strong">
                  ·
                </span>
                <span className="tabular">
                  {t(lang, 'plan.alsoOn')} {more.map((o) => dayMonth(o.start, lang)).join('، ')}
                </span>
              </>
            )}
            <Badge testId="rec-status" tone={estimated ? 'warning' : 'success'}>
              {t(lang, estimated ? 'plan.status.estimated' : 'plan.status.confirmed')}
            </Badge>
          </p>
        )}
      </div>

      <div className="col-start-2 flex items-center justify-between gap-4 sm:col-start-auto sm:justify-end">
        <span
          data-testid="rec-fit"
          className="flex items-center gap-1.5 font-label text-xs font-semibold text-ink"
          title={t(lang, 'plan.score')}
        >
          <span aria-hidden className={cx('size-2 rounded-full', FIT_DOT[rec.band])} />
          {t(lang, `plan.fit.${rec.band}`)}
          <span data-testid="rec-score" className="tabular text-muted">
            <span className="sr-only">{t(lang, 'plan.score')} </span>
            {rec.score}
          </span>
        </span>
        <button
          type="button"
          data-testid="rec-toggle"
          aria-pressed={added}
          aria-label={`${t(lang, added ? 'plan.added' : 'plan.add')}: ${title}`}
          disabled={busy}
          onClick={onToggle}
          title={added ? t(lang, 'plan.remove') : undefined}
          className={cx(buttonClass(added ? 'primary' : 'secondary', 'sm'), 'min-w-24')}
        >
          {added ? <Check /> : <Plus />}
          {t(lang, added ? 'plan.added' : 'plan.add')}
        </button>
      </div>
    </article>
  );
}
