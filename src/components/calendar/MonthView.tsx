'use client';

import { formatHijri, toHijri } from '@/lib/dates/hijri';
import { monthGrid } from '@/lib/dates/month-grid';
import { cx } from '@/components/ui';
import { t, tn, type Lang } from '@/i18n/core';
import { covers, fullDate, parseIso, weekdayLabel, type CalendarItem } from './util';

type Props = {
  lang: Lang;
  year: number;
  month0: number;
  weekStart: 0 | 1 | 6;
  items: CalendarItem[];
  today: string;
  selected: string | null;
  onSelect: (iso: string) => void;
};

const MAX_PILLS = 3;

/** An occasion on a day: neutral ground, a dot in the occasion's own colour; estimated dates are dashed. */
export function Pill({ item, className = '' }: { item: CalendarItem; className?: string }) {
  const estimated = item.occ.status === 'estimated';
  return (
    <span
      data-testid="pill"
      data-status={item.occ.status}
      title={item.event.title}
      className={cx(
        'flex min-w-0 items-center gap-1.5 rounded-[3px] border bg-surface px-1.5 py-0.5 text-start text-[11px] leading-tight font-medium text-ink',
        estimated ? 'border-dashed border-ink/45' : 'border-line-strong',
        className,
      )}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-[1px]" style={{ background: item.event.color }} />
      <span className="truncate">{item.event.title}</span>
    </span>
  );
}

export function MonthView({ lang, year, month0, weekStart, items, today, selected, onSelect }: Props) {
  const weeks = monthGrid(year, month0, weekStart);
  const dows = Array.from({ length: 7 }, (_, i) => (weekStart + i) % 7);
  const isWeekend = (dow: number) => dow === 5 || dow === 6;

  return (
    <div className="overflow-hidden rounded-panel border border-line-strong bg-surface" data-testid="month-grid">
      <div
        role="row"
        aria-label={t(lang, 'calendar.weekdays')}
        className="grid grid-cols-7 border-b-2 border-ink bg-surface"
      >
        {dows.map((dow) => (
          <div key={dow} className="py-3 text-center font-label text-[11px] font-semibold text-ink sm:text-xs">
            <span className="sm:hidden">{weekdayLabel(lang, dow, 'short')}</span>
            <span className="hidden sm:inline">{weekdayLabel(lang, dow, 'long')}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {weeks.map((week, wi) =>
          week.map((iso, ci) => {
            const dow = dows[ci];
            const border = cx(ci < 6 && 'border-e', wi < weeks.length - 1 && 'border-b', 'border-line');
            if (!iso) {
              return (
                <div
                  key={`${wi}-${ci}`}
                  aria-hidden
                  className={cx(border, 'min-h-[4.25rem] bg-bg-subtle sm:min-h-28')}
                />
              );
            }
            const day = Number(iso.slice(8));
            const dayItems = items.filter((it) => covers(it.occ, iso));
            const isToday = iso === today;
            const isSelected = iso === selected;
            const hijriDay = toHijri(parseIso(iso)).day;
            return (
              <button
                key={iso}
                type="button"
                data-testid={`day-${iso}`}
                data-count={dayItems.length}
                aria-label={[
                  fullDate(lang, iso),
                  formatHijri(parseIso(iso), lang),
                  ...(dayItems.length ? [tn(lang, 'calendar.count.short', dayItems.length)] : []),
                ].join(lang === 'ar' ? '، ' : ', ')}
                aria-pressed={isSelected}
                aria-current={isToday ? 'date' : undefined}
                onClick={() => onSelect(iso)}
                className={cx(
                  border,
                  'group relative flex min-h-[4.25rem] min-w-0 flex-col gap-1 p-1 text-start transition-colors duration-150 sm:min-h-28 sm:p-1.5',
                  'focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
                  isSelected
                    ? 'bg-brand-wash shadow-[inset_0_0_0_2px_var(--brand)]'
                    : isWeekend(dow)
                      ? 'bg-bg-subtle hover:bg-brand-wash'
                      : 'bg-surface hover:bg-brand-wash',
                )}
              >
                <span className="flex items-start justify-between gap-1">
                  <span
                    className={cx(
                      'tabular flex size-6 items-center justify-center rounded-full font-display text-sm font-extrabold text-ink sm:size-8 sm:text-base',
                      isToday && 'ring-2 ring-accent',
                    )}
                  >
                    {day}
                  </span>
                  <span className="tabular pt-1 text-[10px] leading-none text-muted sm:text-[11px]">{hijriDay}</span>
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  {dayItems.slice(0, MAX_PILLS).map((it) => (
                    <Pill key={`${it.event.id}-${it.occ.start}`} item={it} className="max-sm:hidden" />
                  ))}
                  {dayItems.length > MAX_PILLS && (
                    <span className="px-1 font-label text-[11px] font-semibold text-brand max-sm:hidden">
                      +{dayItems.length - MAX_PILLS} {t(lang, 'calendar.more')}
                    </span>
                  )}
                  {dayItems.length > 0 && (
                    <span className="flex flex-wrap gap-0.5 px-0.5 sm:hidden" aria-hidden>
                      {dayItems.slice(0, 4).map((it) => (
                        <span
                          key={`${it.event.id}-${it.occ.start}`}
                          className="size-1.5 rounded-[1px]"
                          style={{
                            background: it.occ.status === 'estimated' ? 'transparent' : it.event.color,
                            boxShadow: `inset 0 0 0 1.5px ${it.event.color}`,
                          }}
                        />
                      ))}
                    </span>
                  )}
                </span>
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
