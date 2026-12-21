'use client';

import { Badge, buttonClass, cx } from '@/components/ui';
import { t, type Lang, type MessageKey } from '@/i18n/core';
import type { Recommendation } from '@/lib/recommend';
import { DualDate, KindDot } from '@/components/site/DualDate';
import { dualDay, hijriMonthOf, shortMonth } from '@/components/site/year';
import { toHijri } from '@/lib/dates/hijri';

type Props = {
  rec: Recommendation;
  lang: Lang;
  added: boolean;
  busy: boolean;
  onToggle: () => void;
};

const parse = (iso: string) => new Date(`${iso}T12:00:00Z`);

/** Reasons that only restate the kind («مناسبة وطنية») are already said by the kind line. */
const KIND_ONLY = new Set(['مناسبة وطنية', 'مناسبة دينية']);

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
 * One suggestion as a row of its month: the date once in dual-date notation, then what it is and why,
 * then its fit score and the add toggle.
 */
export function RecommendationCard({ rec, lang, added, busy, onToggle }: Props) {
  const title = lang === 'en' ? rec.titleEn : rec.titleAr;
  const first = rec.occurrences[0];
  const color = rec.color ?? 'var(--brand)';
  const reasons = rec.reasons.filter((r) => !KIND_ONLY.has(r.ar));
  return (
    <article
      data-testid="rec-card"
      className={cx(
        'flex flex-wrap items-start gap-x-4 gap-y-3 px-4 py-4 transition-colors duration-200 sm:flex-nowrap sm:items-center sm:px-5',
        added ? 'bg-lav' : 'bg-surface',
      )}
    >
      {first && (
        <div className="flex w-14 shrink-0 flex-col items-center gap-1 border-e border-line pe-3">
          <DualDate {...dualDay(first.start)} size="lg" className="w-auto" />
          <span className="text-[13px] leading-none text-[#6a5d7a]">{shortMonth(first.start, lang)}</span>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-col gap-1">
          <h4 className="font-display text-[17px] leading-snug font-semibold text-ink">{title}</h4>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
            <span data-testid="rec-kind" className="flex items-center gap-1.5 font-medium text-ink">
              <KindDot color={color} estimated={first?.status === 'estimated'} />
              {t(lang, `doc.kind.${rec.kind}` as MessageKey)}
            </span>
            {rec.occurrences.map((o) => (
              <span key={o.start} className="flex flex-wrap items-center gap-2">
                <Badge testId="rec-status" tone={o.status === 'confirmed' ? 'success' : 'warning'}>
                  {t(lang, o.status === 'confirmed' ? 'plan.status.confirmed' : 'plan.status.estimated')}
                </Badge>
                <span className="tabular">
                  {o !== first && `${Number(o.start.slice(8))} ${shortMonth(o.start, lang)} · `}
                  {o.end !== o.start && `– ${Number(o.end.slice(8))} ${shortMonth(o.end, lang)} · `}
                  {hijriMonthOf(o.start, lang)} {toHijri(parse(o.start)).year}
                </span>
              </span>
            ))}
          </span>
        </div>
        <ul data-testid="rec-reasons" className="flex flex-wrap gap-1.5 empty:hidden">
          {reasons.map((r) => (
            <li key={r.ar} className="rounded-full bg-lav px-2.5 py-0.5 text-[13px] text-[#5a4a6b] [.bg-lav_&]:bg-surface">
              {lang === 'en' ? r.en : r.ar}
            </li>
          ))}
        </ul>
      </div>
      <div className="ms-auto flex shrink-0 items-center gap-4 sm:ms-0">
        <p data-testid="rec-fit" className="flex flex-col items-center leading-none" title={t(lang, 'plan.score')}>
          <span data-testid="rec-score" className="tabular font-display text-xl font-semibold text-brand">
            {rec.score}
          </span>
          <span className="mt-1 text-[13px] text-muted">{t(lang, 'plan.score')}</span>
        </p>
        <button
          type="button"
          data-testid="rec-toggle"
          aria-pressed={added}
          disabled={busy}
          onClick={onToggle}
          title={added ? t(lang, 'plan.remove') : undefined}
          className={cx(buttonClass(added ? 'primary' : 'secondary', 'sm'), 'min-w-24 shrink-0')}
        >
          {added ? <Check /> : <Plus />}
          {t(lang, added ? 'plan.added' : 'plan.add')}
        </button>
      </div>
    </article>
  );
}
