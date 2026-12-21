'use client';

import { Badge, buttonClass, cx } from '@/components/ui';
import { formatHijri } from '@/lib/dates/hijri';
import { t, type Lang, type MessageKey } from '@/i18n/core';
import type { Recommendation } from '@/lib/recommend';
import { DualDate, KindDot } from '@/components/site/DualDate';
import { dualDay, shortMonth } from '@/components/site/year';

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

/** One suggestion on its month: the date block at the start, then what, why and how well it fits. */
export function RecommendationCard({ rec, lang, added, busy, onToggle }: Props) {
  const title = lang === 'en' ? rec.titleEn : rec.titleAr;
  const first = rec.occurrences[0];
  const color = rec.color ?? 'var(--brand)';
  const estimated = first?.status === 'estimated';
  return (
    <article
      data-testid="rec-card"
      className={cx(
        'flex gap-4 rounded-2xl border p-4 transition-[background-color,border-color] duration-200 sm:p-5',
        added ? 'border-[#cdb9de] bg-lav' : 'border-line bg-surface hover:border-[#d9cbe6]',
      )}
    >
      {first && (
        <div
          className={cx(
            'flex h-fit flex-col items-center gap-1 rounded-xl px-1 py-2',
            added ? 'bg-surface' : 'bg-lav',
          )}
        >
          <DualDate {...dualDay(first.start)} size="lg" />
          <span className="text-[11px] font-medium text-[#6a5d7a]">{shortMonth(first.start, lang)}</span>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <header className="flex flex-col gap-1.5">
          <span className="flex flex-wrap items-center gap-2">
            <span data-testid="rec-kind" className="flex items-center gap-1.5 text-xs font-medium text-muted">
              <KindDot color={color} estimated={estimated} />
              {t(lang, `doc.kind.${rec.kind}` as MessageKey)}
            </span>
          </span>
          <h4 className="font-display text-[17px] leading-snug font-semibold text-ink">{title}</h4>
        </header>

        <ul className="flex flex-col gap-1.5">
          {rec.occurrences.map((o) => {
            const range = o.end !== o.start;
            return (
              <li key={o.start} className="flex flex-col gap-0.5">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-ink">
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

        <ul data-testid="rec-reasons" className="flex flex-wrap gap-1.5">
          {rec.reasons.map((r) => (
            <li
              key={r.ar}
              className={cx(
                'rounded-full px-2.5 py-0.5 text-xs text-[#5a4a6b]',
                added ? 'bg-surface' : 'bg-lav',
              )}
            >
              {lang === 'en' ? r.en : r.ar}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center gap-3 pt-1">
          <div className="flex min-w-0 flex-1 items-center gap-2" data-testid="rec-fit">
            <span className="text-xs whitespace-nowrap text-muted">{t(lang, 'plan.score')}</span>
            <span
              className="h-1.5 min-w-8 flex-1 overflow-hidden rounded-full bg-lav-strong"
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
          <button
            type="button"
            data-testid="rec-toggle"
            aria-pressed={added}
            disabled={busy}
            onClick={onToggle}
            title={added ? t(lang, 'plan.remove') : undefined}
            className={cx(buttonClass(added ? 'primary' : 'secondary', 'sm'), 'shrink-0')}
          >
            {added ? <Check /> : <Plus />}
            {t(lang, added ? 'plan.added' : 'plan.add')}
          </button>
        </div>
      </div>
    </article>
  );
}
