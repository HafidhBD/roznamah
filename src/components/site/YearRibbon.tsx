'use client';

import { cx, focusRing } from '@/components/ui';

export type RibbonMonth = {
  key: string;
  short: string;
  /** Full label for assistive tech, e.g. «سبتمبر 2027». */
  label: string;
  /** Occasions already in the calendar this month (filled dots). */
  added: number;
  /** Further occasions on offer this month (hollow dots). */
  offered?: number;
};

const MAX_DOTS = 6;

/**
 * The signature: the year as one 12-segment capsule. Each month shows its occasions as a stack of
 * dots (filled = in the calendar, hollow = suggested); picking a segment moves to that month.
 */
export function YearRibbon({
  label,
  months,
  current,
  onPick,
  testIdPrefix,
  todayKey,
  className,
}: {
  label: string;
  months: RibbonMonth[];
  current?: string | null;
  onPick: (key: string) => void;
  testIdPrefix?: string;
  todayKey?: string;
  className?: string;
}) {
  let ink = 0;
  return (
    <nav aria-label={label} className={className}>
      <ol className="grid grid-cols-6 gap-1 rounded-[22px] bg-lav p-1 md:grid-cols-12 md:rounded-full">
        {months.map((m) => {
          const on = m.key === current;
          const offered = m.offered ?? 0;
          const total = m.added + offered;
          const shown = Math.min(total, MAX_DOTS);
          return (
            <li key={m.key} className="min-w-0">
              <button
                type="button"
                data-testid={testIdPrefix ? `${testIdPrefix}${m.key}` : undefined}
                aria-current={on ? 'true' : undefined}
                aria-label={`${m.label} · ${total}`}
                onClick={() => onPick(m.key)}
                className={cx(
                  'relative flex min-h-[52px] w-full flex-col items-center justify-center gap-1 rounded-[18px] px-1 transition-[background-color,color,box-shadow] duration-200 md:rounded-full',
                  focusRing,
                  on
                    ? 'bg-brand text-white shadow-[0_2px_8px_-2px_rgb(58_22_86/0.45)]'
                    : 'text-ink hover:bg-surface',
                )}
              >
                <span className="flex items-center gap-1 text-[14px] leading-none font-semibold">
                  {m.short}
                  {m.key === todayKey && (
                    <span aria-hidden className="size-1.5 rounded-full bg-today ring-2 ring-today/30" />
                  )}
                </span>
                <span aria-hidden className="flex h-2 items-center gap-[3px]">
                  {total === 0 ? (
                    <span className={cx('h-px w-3 rounded-full', on ? 'bg-white/60' : 'bg-[#cdb9de]')} />
                  ) : (
                    Array.from({ length: shown }, (_, i) => {
                      const filled = i < m.added;
                      const color = on ? '#fff' : 'var(--brand)';
                      return (
                        <span
                          key={i}
                          className="yp-ink size-[6px] rounded-full"
                          style={
                            {
                              '--i': ink++,
                              background: filled ? color : 'transparent',
                              boxShadow: `inset 0 0 0 1.4px ${color}`,
                            } as React.CSSProperties
                          }
                        />
                      );
                    })
                  )}
                  {total > MAX_DOTS && (
                    <span className={cx('tabular text-[12px] leading-none font-semibold', on ? 'text-white' : 'text-brand')}>
                      +{total - MAX_DOTS}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
