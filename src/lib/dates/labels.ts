import type { Lang } from '@/i18n/core';

/**
 * Gregorian labels shared by the pages. Building an `Intl.DateTimeFormat` is slow on a phone (a list of
 * 100 occasions would build hundreds), so each one is made once and kept.
 */
const cache = new Map<string, Intl.DateTimeFormat>();
export function dateFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = cache.get(key);
  if (!f) cache.set(key, (f = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options })));
  return f;
}

export const parseIso = (iso: string) => new Date(`${iso}T12:00:00Z`);
/** en-GB sets the day before the month; its «Sept» is the reason short months use en-US. */
export const gregorianLocale = (lang: Lang) => (lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB');

/** «9 مارس», "9 March". */
export const dayMonth = (lang: Lang, iso: string) =>
  dateFormat(gregorianLocale(lang), { day: 'numeric', month: 'long' }).format(parseIso(iso));

/** «1 فبراير 2027», "1 February 2027". */
export const fullDate = (lang: Lang, iso: string) =>
  dateFormat(gregorianLocale(lang), { day: 'numeric', month: 'long', year: 'numeric' }).format(parseIso(iso));

/** «9 مارس», «9–11 مارس» or «30 مارس – 2 أبريل»: the month is written once when both days share it. */
export function dateRange(lang: Lang, start: string, end: string): string {
  if (start === end) return dayMonth(lang, start);
  if (start.slice(0, 7) === end.slice(0, 7)) return `${Number(start.slice(8, 10))}–${dayMonth(lang, end)}`;
  return `${dayMonth(lang, start)} – ${dayMonth(lang, end)}`;
}

/** «فبراير» / "Feb": every short month in three letters in English. */
export const monthName = (lang: Lang, year: number, month0: number, style: 'long' | 'short' = 'long') =>
  dateFormat(style === 'short' && lang === 'en' ? 'en-US' : gregorianLocale(lang), { month: style }).format(
    new Date(Date.UTC(year, month0, 1, 12)),
  );
