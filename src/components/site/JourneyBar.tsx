import type { ReactNode } from 'react';
import Link from 'next/link';
import { cx, focusRing } from '@/components/ui';
import { splitCount, tn, type Lang } from '@/i18n/core';

/**
 * The floating purple bar every stage shares: the way back at the start, where you stand in the middle,
 * the one next action at the end. Always in the same place, above the phone's bottom steps.
 */
export function JourneyBar({
  back,
  notice,
  children,
  next,
}: {
  back?: { href: string; label: string };
  /** An alert to stack above the bar. */
  notice?: ReactNode;
  children: ReactNode;
  next: ReactNode;
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-2 px-3 md:bottom-4">
      {notice && <div className="pointer-events-auto w-full max-w-[560px]">{notice}</div>}
      <div
        data-plan-bar
        className={cx(
          'rz-band pointer-events-auto flex w-full max-w-[560px] items-center gap-2 rounded-panel py-2 pe-2 sm:gap-3 shadow-paper',
          back ? 'ps-2' : 'ps-5',
        )}
      >
        {back && (
          <Link
            href={back.href}
            data-testid="journey-back"
            className={cx(
              'flex h-10 min-w-10 shrink-0 items-center justify-center gap-2 rounded-ctl font-label text-sm font-medium text-white sm:ps-2 sm:pe-3 transition-colors duration-150 hover:bg-white/15',
              focusRing,
            )}
          >
            <svg viewBox="0 0 20 20" className="size-5 rtl:rotate-180" aria-hidden>
              <path
                d="M16 10H4.5M9 5l-5 5 5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="sr-only sm:not-sr-only">{back.label}</span>
          </Link>
        )}
        <div className="min-w-0 flex-1">{children}</div>
        {next}
      </div>
    </div>
  );
}

/** «3 مناسبات في تقويمك»: the count as the bar's figure, the noun in the form its number takes. */
export function JourneyCount({ lang, count, testId }: { lang: Lang; count: number; testId: string }) {
  const [figure, rest] = splitCount(tn(lang, 'plan.bar.suffix', count), count);
  return (
    <p
      className="flex items-baseline gap-2 font-label text-sm leading-tight text-on-brand-muted"
      data-testid={testId}
      data-count={count}
    >
      {figure && (
        <span
          data-testid={testId === 'plan-bar' ? 'plan-count' : undefined}
          className="tabular font-display text-[26px] leading-none font-extrabold text-white"
        >
          {figure}
        </span>
      )}{' '}
      {rest}
    </p>
  );
}
