import type { Lang } from '@/i18n/core';
import type { CalendarEventView } from '@/lib/draft';
import { dateFormat, dateRange, fullDate, gregorianLocale, monthName, parseIso } from '@/lib/dates/labels';
import type { Occurrence } from '@/lib/dates/occurrences';

/** One occurrence of one draft event: the unit the month and list views render. */
export type CalendarItem = { event: CalendarEventView; occ: Occurrence };

export { dateRange, fullDate, parseIso };

export const pad = (n: number) => String(n).padStart(2, '0');

export const monthLabel = (lang: Lang, year: number, month0: number, style: 'long' | 'short' = 'long') =>
  style === 'short' ? monthName(lang, year, month0, 'short') : `${monthName(lang, year, month0)} ${year}`;

/** The month's name alone (no year), for the poster-scale month heading. */
export const monthOnly = (lang: Lang, year: number, month0: number) => monthName(lang, year, month0);

export const dayLabel = (lang: Lang, iso: string) =>
  dateFormat(gregorianLocale(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
    parseIso(iso),
  );

export const weekdayLabel = (lang: Lang, dow: number, style: 'short' | 'long' = 'short') =>
  // 2027-01-03 is a Sunday.
  dateFormat(gregorianLocale(lang), { weekday: style }).format(new Date(Date.UTC(2027, 0, 3 + dow, 12)));

export function flattenItems(events: CalendarEventView[]): CalendarItem[] {
  return events
    .flatMap((event) => event.occurrences.map((occ) => ({ event, occ })))
    .sort((a, b) => a.occ.start.localeCompare(b.occ.start) || a.event.title.localeCompare(b.event.title));
}

export const covers = (occ: { start: string; end: string }, iso: string) => occ.start <= iso && iso <= occ.end;

/** The 12 consecutive months of the span, from a `YYYY-MM-01` start. */
export function spanMonths(startMonth: string): { year: number; month0: number; key: string }[] {
  const y = Number(startMonth.slice(0, 4));
  const m = Number(startMonth.slice(5, 7)) - 1;
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(y, m + i, 1, 12));
    const year = d.getUTCFullYear();
    const month0 = d.getUTCMonth();
    return { year, month0, key: `${year}-${pad(month0 + 1)}` };
  });
}

export function spanBounds(startMonth: string) {
  const months = spanMonths(startMonth);
  const last = months[11];
  const lastDay = new Date(Date.UTC(last.year, last.month0 + 1, 0, 12)).getUTCDate();
  return { min: startMonth, max: `${last.key}-${pad(lastDay)}` };
}
