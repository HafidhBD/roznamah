'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { cx, focusRing } from '@/components/ui';
import { useJourney } from './JourneyProvider';
import { currentStep, openDownload, type NavItem } from './nav';

type Props = { items: NavItem[]; label: string; doneLabel: string };

/** The stage's numeral in a square: solid on the current stage, a tick once it is behind you, a rule ahead. */
function Mark({ n, state }: { n: number; state: 'done' | 'current' | 'ahead' }) {
  return (
    <span
      aria-hidden
      className={cx(
        'tabular flex size-6 shrink-0 items-center justify-center rounded-tag border font-display text-[13px] leading-none font-extrabold transition-colors duration-150',
        state === 'current' && 'border-brand bg-brand text-white',
        state === 'done' && 'border-brand bg-surface text-brand',
        state === 'ahead' && 'border-line-strong bg-surface text-muted',
      )}
    >
      {state === 'done' ? (
        <svg viewBox="0 0 16 16" className="size-3.5">
          <path
            d="m3.5 8.5 3 3 6-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        n
      )}
    </span>
  );
}

function useSteps(items: NavItem[]) {
  const pathname = usePathname();
  const downloadOpen = useSearchParams().get('download') === '1';
  const { count } = useJourney();
  const current = currentStep(pathname, downloadOpen);
  // An emailed link may be opened on another device, where this browser holds no calendar.
  const underway = count > 0 || pathname.startsWith('/download/');
  return items.map((item, i) => ({
    ...item,
    n: i + 1,
    state: i === current ? ('current' as const) : underway && i < current ? ('done' as const) : ('ahead' as const),
    // Already in the studio: open the dialog in place instead of loading the page again.
    onClick:
      item.id === 'download' && pathname === '/studio'
        ? (e: React.MouseEvent) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            if (!downloadOpen) openDownload();
          }
        : undefined,
  }));
}

/** Desktop: the four stages in the header, in order, joined by a rule that fills as they are passed. */
export function HeaderSteps({ items, label, doneLabel }: Props) {
  const steps = useSteps(items);
  return (
    <nav aria-label={label} className="hidden h-full md:block">
      <ol className="flex h-full items-stretch">
        {steps.map((s, i) => (
          <Fragment key={s.id}>
            {i > 0 && (
              <li
                aria-hidden
                className={cx(
                  'hidden h-px w-6 self-center lg:block',
                  steps[i - 1].state === 'done' ? 'bg-brand' : 'bg-line-strong',
                )}
              />
            )}
            <li className="flex">
              <Link
                href={s.href}
                onClick={s.onClick}
                data-testid={`nav-${s.id}`}
                data-state={s.state}
                aria-current={s.state === 'current' ? 'page' : undefined}
                className={cx(
                  'relative flex items-center gap-2 px-1.5 font-label text-[15px] font-medium whitespace-nowrap transition-colors duration-150 lg:px-2.5',
                  focusRing,
                  '-outline-offset-2',
                  s.state === 'current'
                    ? 'font-semibold text-brand after:absolute after:inset-x-1.5 after:-bottom-px after:h-[3px] after:bg-brand lg:after:inset-x-2.5'
                    : s.state === 'done'
                      ? 'text-ink hover:text-brand'
                      : 'text-muted hover:text-ink',
                )}
              >
                <Mark n={s.n} state={s.state} />
                {s.label}
                {s.state === 'done' && <span className="sr-only">({doneLabel})</span>}
              </Link>
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

/** Phones: the same four stages along the bottom, within thumb reach. */
export function BottomSteps({ items, label, doneLabel }: Props) {
  const steps = useSteps(items);
  return (
    <nav
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ol className="grid grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.id} className="relative">
            {i > 0 && (
              <span
                aria-hidden
                className={cx(
                  'absolute start-[calc(-50%+18px)] end-[calc(50%+18px)] top-[21px] h-px',
                  steps[i - 1].state === 'done' ? 'bg-brand' : 'bg-line-strong',
                )}
              />
            )}
            <Link
              href={s.href}
              onClick={s.onClick}
              data-testid={`bottom-nav-${s.id}`}
              data-state={s.state}
              aria-current={s.state === 'current' ? 'page' : undefined}
              className={cx(
                'relative flex min-h-16 flex-col items-center gap-1.5 pt-[9px] pb-2 font-label text-xs font-medium transition-colors duration-150',
                focusRing,
                '-outline-offset-2',
                s.state === 'current'
                  ? 'font-semibold text-brand'
                  : s.state === 'done'
                    ? 'text-ink'
                    : 'text-muted hover:text-ink',
              )}
            >
              <Mark n={s.n} state={s.state} />
              {s.label}
              {s.state === 'done' && <span className="sr-only">({doneLabel})</span>}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
