import type { Lang } from '@/i18n/core';
import { toHijri } from '@/lib/dates/hijri';

/**
 * Shared date language of the Year Planner: every Gregorian month is labelled with the Hijri months
 * it spans, and every date pairs its Gregorian day with the Umm al-Qura day beneath.
 */

const parse = (iso: string) => new Date(`${iso}T12:00:00Z`);
const pad = (n: number) => String(n).padStart(2, '0');
const gregLocale = (lang: Lang) => (lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB');
const hijriLocale = (lang: Lang) =>
  lang === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : 'en-u-ca-islamic-umalqura-nu-latn';

export type YearMonth = {
  /** `YYYY-MM` */
  key: string;
  year: number;
  month0: number;
  long: string;
  short: string;
  /** e.g. «رجب – شعبان 1448». */
  hijri: string;
  /** The same without the year: «رجب – شعبان». */
  hijriNames: string;
  /** Leading blank days before the 1st in a Sunday-first week, and the month's length. */
  lead: number;
  days: number;
};

export function hijriMonthName(d: Date, lang: Lang) {
  return new Intl.DateTimeFormat(hijriLocale(lang), { timeZone: 'UTC', month: 'long' }).format(d);
}

/** The Hijri months a Gregorian month overlaps («رجب – شعبان»). */
export function hijriNames(year: number, month0: number, lang: Lang) {
  const a = hijriMonthName(new Date(Date.UTC(year, month0, 1, 12)), lang);
  const b = hijriMonthName(new Date(Date.UTC(year, month0 + 1, 0, 12)), lang);
  return a === b ? a : `${a} – ${b}`;
}

/** The Hijri months a Gregorian month overlaps, with the Hijri year of its last day. */
export function hijriRange(year: number, month0: number, lang: Lang) {
  return `${hijriNames(year, month0, lang)} ${toHijri(new Date(Date.UTC(year, month0 + 1, 0, 12))).year}`;
}

/** The 12 months from a `YYYY-MM-01` start, labelled in both calendars. */
export function yearMonths(startMonth: string, lang: Lang): YearMonth[] {
  const y = Number(startMonth.slice(0, 4));
  const m = Number(startMonth.slice(5, 7)) - 1;
  const long = new Intl.DateTimeFormat(gregLocale(lang), { timeZone: 'UTC', month: 'long' });
  const short = new Intl.DateTimeFormat(gregLocale(lang), { timeZone: 'UTC', month: 'short' });
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(y, m + i, 1, 12));
    const year = d.getUTCFullYear();
    const month0 = d.getUTCMonth();
    return {
      key: `${year}-${pad(month0 + 1)}`,
      year,
      month0,
      long: long.format(d),
      short: short.format(d),
      hijri: hijriRange(year, month0, lang),
      hijriNames: hijriNames(year, month0, lang),
      lead: d.getUTCDay(),
      days: new Date(Date.UTC(year, month0 + 1, 0, 12)).getUTCDate(),
    };
  });
}

/** Gregorian day number and Umm al-Qura day number of an ISO date. */
export function dualDay(iso: string) {
  return { day: Number(iso.slice(8, 10)), hijriDay: toHijri(parse(iso)).day };
}

/** Short Gregorian month («سبتمبر» / «Sep»). */
export function shortMonth(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(gregLocale(lang), { timeZone: 'UTC', month: 'short' }).format(parse(iso));
}

/** Short Hijri month name of an ISO date. */
export function hijriMonthOf(iso: string, lang: Lang) {
  return hijriMonthName(parse(iso), lang);
}

export type PlannerEntry = {
  id: string;
  title: string;
  start: string;
  day: number;
  hijriDay: number;
  color: string;
  estimated: boolean;
};

export type PlannerMonth = YearMonth & { entries: PlannerEntry[] };

/** Lays occurrences out on the 12 months of the span, each month's entries in date order. */
export function plannerMonths(
  events: { id: string; title: string; color: string; occurrences: { start: string; status: string }[] }[],
  startMonth: string,
  lang: Lang,
): PlannerMonth[] {
  const months: PlannerMonth[] = yearMonths(startMonth, lang).map((m) => ({ ...m, entries: [] }));
  const byKey = new Map(months.map((m) => [m.key, m]));
  for (const ev of events) {
    for (const occ of ev.occurrences) {
      const month = byKey.get(occ.start.slice(0, 7));
      if (!month) continue;
      month.entries.push({
        id: `${ev.id}-${occ.start}`,
        title: ev.title,
        start: occ.start,
        ...dualDay(occ.start),
        color: ev.color,
        estimated: occ.status === 'estimated',
      });
    }
  }
  for (const m of months) m.entries.sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
  return months;
}
