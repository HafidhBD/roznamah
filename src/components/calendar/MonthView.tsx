'use client';

import { formatHijri, toHijri } from '@/lib/dates/hijri';
import { monthGrid } from '@/lib/dates/month-grid';
import { cx } from '@/components/ui';
import { t, type Lang } from '@/i18n/core';
import { covers, parseIso, weekdayLabel, type CalendarItem } from './util';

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
        'flex min-w-0 items-center gap-1.5 rounded-full border px-2 py-[3px] text-start text-[11.5px] leading-tight font-medium text-ink',
        estimated ? 'border-dashed border-[#b9a6cc] bg-surface' : 'border-transparent bg-lav',
        className,
      )}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: item.event.color }} />
      <span className="truncate">{item.event.title}</span>
    </span>
  );
}

export function MonthView({ lang, year, month0, weekStart, items, today, selected, onSelect }: Props) {
  const weeks = monthGrid(year, month0, weekStart);
  const dows = Array.from({ length: 7 }, (_, i) => (weekStart + i) % 7);
  const isWeekend = (dow: number) => dow === 5 || dow === 6;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface" data-testid="month-grid">
      <div
        role="row"
        aria-label={t(lang, 'calendar.weekdays')}
        className="grid grid-cols-7 border-b border-line bg-lav"
      >
        {dows.map((dow) => (
          <div key={dow} className="py-2.5 text-center text-xs font-semibold text-[#5a4a6b]">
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
                  className={cx(border, 'min-h-[4.5rem] bg-[repeating-linear-gradient(135deg,transparent_0_6px,#f4eef9_6px_7px)] sm:min-h-28')}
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
                aria-label={`${formatHijri(parseIso(iso), lang)} · ${iso}`}
                aria-pressed={isSelected}
                aria-current={isToday ? 'date' : undefined}
                onClick={() => onSelect(iso)}
                className={cx(
                  border,
                  'group relative flex min-h-[4.5rem] min-w-0 flex-col gap-1 p-1 text-start transition-colors duration-200 sm:min-h-28 sm:p-1.5',
                  'focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
                  isSelected
                    ? 'bg-lav shadow-[inset_0_0_0_2px_var(--brand)]'
                    : isWeekend(dow)
                      ? 'bg-bg-subtle hover:bg-lav/70'
                      : 'bg-surface hover:bg-lav/70',
                )}
              >
                <span className="tabular flex w-7 flex-col items-center gap-0.5 sm:w-8">
                  <span
                    className={cx(
                      'flex size-6 items-center justify-center rounded-full font-display text-[14px] font-semibold text-ink sm:size-7 sm:text-[15px]',
                      isToday && 'bg-today',
                    )}
                  >
                    {day}
                  </span>
                  <span className="text-[10px] leading-none text-muted sm:text-[11px]">{hijriDay}</span>
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  {dayItems.slice(0, MAX_PILLS).map((it) => (
                    <Pill key={`${it.event.id}-${it.occ.start}`} item={it} className="max-sm:hidden" />
                  ))}
                  {dayItems.length > MAX_PILLS && (
                    <span className="px-1 text-[11px] font-semibold text-brand max-sm:hidden">
                      +{dayItems.length - MAX_PILLS} {t(lang, 'calendar.more')}
                    </span>
                  )}
                  {dayItems.length > 0 && (
                    <span className="flex flex-wrap gap-0.5 px-0.5 sm:hidden" aria-hidden>
                      {dayItems.slice(0, 4).map((it) => (
                        <span
                          key={`${it.event.id}-${it.occ.start}`}
                          className="size-1.5 rounded-full"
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
