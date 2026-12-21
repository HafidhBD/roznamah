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

/** Gregorian (sun) and Umm al-Qura (moon) markers, so each date line says which calendar it is. */
const Sun = () => (
  <svg viewBox="0 0 16 16" aria-hidden className="mt-1 size-3.5 text-muted">
    <circle cx="8" cy="8" r="3" fill="currentColor" />
    <path
      d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);
const Moon = () => (
  <svg viewBox="0 0 12 12" aria-hidden className="mt-[3px] size-3.5 text-accent-ink">
    <path d="M7.6 1.4a4.8 4.8 0 1 0 3 7.9A4 4 0 0 1 7.6 1.4Z" fill="currentColor" />
  </svg>
);

export function RecommendationCard({ rec, lang, added, busy, onToggle }: Props) {
  const title = lang === 'en' ? rec.titleEn : rec.titleAr;
  return (
    <article
      data-testid="rec-card"
      className={cx(
        'flex flex-col gap-4 rounded-card p-5 ring-1 transition-[background-color,box-shadow] duration-200 md:p-6',
        added ? 'bg-brand-soft ring-brand/40' : 'bg-surface ring-line hover:ring-line-strong',
      )}
    >
      <header className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span data-testid="rec-kind" className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ background: rec.color ?? 'var(--brand)' }}
            />
            {t(lang, `doc.kind.${rec.kind}` as MessageKey)}
          </span>
          <h3 className="font-display text-[17px] leading-snug font-bold text-ink">{title}</h3>
        </div>
        <button
          type="button"
          data-testid="rec-toggle"
          aria-pressed={added}
          disabled={busy}
          onClick={onToggle}
          title={added ? t(lang, 'plan.remove') : undefined}
          className={cx(buttonClass(added ? 'primary' : 'secondary', 'sm'), 'shrink-0 rounded-full px-4')}
        >
          {added ? <Check /> : <Plus />}
          {t(lang, added ? 'plan.added' : 'plan.add')}
        </button>
      </header>

      <ul className="flex flex-col gap-2.5">
        {rec.occurrences.map((o) => {
          const range = o.end !== o.start;
          return (
            <li key={o.start} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-ctl bg-bg-subtle px-3 py-2.5">
              <Sun />
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-semibold text-ink">
                  {formatGregorian(o.start, lang)}
                  {range ? ` – ${formatGregorian(o.end, lang)}` : ''}
                </span>
                <Badge testId="rec-status" tone={o.status === 'confirmed' ? 'success' : 'warning'}>
                  {t(lang, o.status === 'confirmed' ? 'plan.status.confirmed' : 'plan.status.estimated')}
                </Badge>
              </span>
              <Moon />
              <span className="text-[13px] text-accent-ink">
                <span className="sr-only">{t(lang, 'plan.hijri')}: </span>
                {formatHijri(parse(o.start), lang)}
              </span>
            </li>
          );
        })}
      </ul>

      <ul data-testid="rec-reasons" className="flex flex-wrap gap-1.5">
        {rec.reasons.map((r) => (
          <li key={r.ar} className="rounded-full px-2.5 py-0.5 text-xs text-muted ring-1 ring-line">
            {lang === 'en' ? r.en : r.ar}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex items-center gap-3" data-testid="rec-fit">
        <span className="text-xs text-muted">{t(lang, 'plan.score')}</span>
        <span
          className="h-1 flex-1 overflow-hidden rounded-full bg-line"
          role="meter"
          aria-label={t(lang, 'plan.score')}
          aria-valuenow={rec.score}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span className="wave-line block h-full rounded-full" style={{ width: `${rec.score}%` }} />
        </span>
        <span data-testid="rec-score" className="tabular text-xs font-semibold text-ink">
          {rec.score}
        </span>
      </div>
    </article>
  );
}
