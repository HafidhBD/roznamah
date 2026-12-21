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

export function RecommendationCard({ rec, lang, added, busy, onToggle }: Props) {
  const title = lang === 'en' ? rec.titleEn : rec.titleAr;
  return (
    <article
      data-testid="rec-card"
      data-added={added || undefined}
      className={cx(
        'grid gap-4 px-4 py-4 transition-colors duration-200 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-x-8 sm:px-6 sm:py-5',
        added ? 'bg-brand-soft' : 'bg-white',
      )}
    >
      <div className="flex min-w-0 flex-col gap-2.5">
        <span data-testid="rec-kind" className="flex items-center gap-1.5 text-xs font-medium text-muted">
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ background: rec.color ?? 'var(--brand)' }}
          />
          {t(lang, `doc.kind.${rec.kind}` as MessageKey)}
        </span>
        <h3 className="font-display text-[17px] leading-snug font-semibold text-ink">{title}</h3>

        <ul className="flex flex-col gap-1.5">
          {rec.occurrences.map((o) => {
            const range = o.end !== o.start;
            return (
              <li key={o.start} className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="tabular text-[15px] font-semibold text-ink">
                  {formatGregorian(o.start, lang)}
                  {range ? ` – ${formatGregorian(o.end, lang)}` : ''}
                </span>
                <Badge testId="rec-status" tone={o.status === 'confirmed' ? 'success' : 'warning'}>
                  {t(lang, o.status === 'confirmed' ? 'plan.status.confirmed' : 'plan.status.estimated')}
                </Badge>
                <span className="tabular basis-full text-[13px] text-muted">
                  {t(lang, 'plan.hijri')}: {formatHijri(parse(o.start), lang)}
                </span>
              </li>
            );
          })}
        </ul>

        <ul data-testid="rec-reasons" className="flex flex-wrap gap-1.5">
          {rec.reasons.map((r) => (
            <li
              key={r.ar}
              className={cx(
                'rounded-md px-2 py-0.5 text-xs text-muted ring-1',
                added ? 'bg-white/70 ring-[#e3d6ee]' : 'bg-bg-subtle ring-line',
              )}
            >
              {lang === 'en' ? r.en : r.ar}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-stretch sm:justify-start sm:gap-4">
        <button
          type="button"
          data-testid="rec-toggle"
          aria-pressed={added}
          disabled={busy}
          onClick={onToggle}
          title={added ? t(lang, 'plan.remove') : undefined}
          className={cx(buttonClass(added ? 'ghost' : 'secondary', 'sm'), 'shrink-0 sm:w-full', added && 'bg-white')}
        >
          {added ? <Check /> : <Plus />}
          {t(lang, added ? 'plan.added' : 'plan.add')}
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:flex-none" data-testid="rec-fit">
          <span className="text-xs whitespace-nowrap text-muted">{t(lang, 'plan.score')}</span>
          <span
            className="h-1 min-w-10 flex-1 overflow-hidden rounded-full bg-line"
            role="meter"
            aria-label={t(lang, 'plan.score')}
            aria-valuenow={rec.score}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span className="block h-full rounded-full bg-brand" style={{ width: `${rec.score}%` }} />
          </span>
          <span data-testid="rec-score" className="tabular text-xs font-semibold text-ink">
            {rec.score}
          </span>
        </div>
      </div>
    </article>
  );
}
