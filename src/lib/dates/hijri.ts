import type { Lang } from '@/i18n/core';
import { dateFormat } from './labels';

export type HijriDate = { year: number; month: number; day: number };

const DAY_MS = 86_400_000;

const numericFormat = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

export function toHijri(d: Date): HijriDate {
  const out: Partial<HijriDate> = {};
  for (const p of numericFormat.formatToParts(d)) {
    if (p.type === 'year') out.year = parseInt(p.value, 10);
    else if (p.type === 'month') out.month = parseInt(p.value, 10);
    else if (p.type === 'day') out.day = parseInt(p.value, 10);
  }
  return out as HijriDate;
}

/** Gregorian date (UTC noon) of an Umm al-Qura Hijri date. */
export function hijriToGregorian(hYear: number, hMonth: number, hDay: number): Date {
  const epoch = Date.UTC(622, 6, 16, 12);
  const estimate = epoch + ((hYear - 1) * 354.367 + (hMonth - 1) * 29.53 + hDay - 1) * DAY_MS;
  const base = new Date(Math.floor(estimate / DAY_MS) * DAY_MS + DAY_MS / 2);
  for (let i = 0; i <= 20; i++) {
    for (const sign of i === 0 ? [1] : [1, -1]) {
      const cand = new Date(base.getTime() + sign * i * DAY_MS);
      const h = toHijri(cand);
      if (h.year === hYear && h.month === hMonth && h.day === hDay) return cand;
    }
  }
  throw new Error(`No Gregorian date found for Hijri ${hYear}-${hMonth}-${hDay}`);
}

/** «1 شوال 1448 هـ», "1 Shawwal 1448 AH". */
export function formatHijri(d: Date, lang: Lang): string {
  if (lang === 'ar')
    return dateFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(d);
  const { day, year } = toHijri(d);
  return `${day} ${dateFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'long' }).format(d)} ${year} AH`;
}

/** Hijri months a Gregorian month spans: «رجب – شعبان 1448», «ذو الحجة 1448 – محرم 1449». */
export function hijriMonths(lang: Lang, year: number, month0: number): string {
  const days = [new Date(Date.UTC(year, month0, 1, 12)), new Date(Date.UTC(year, month0 + 1, 0, 12))];
  const locale =
    lang === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : 'en-u-ca-islamic-umalqura-nu-latn';
  const [from, to] = days.map((d) => dateFormat(locale, { month: 'long' }).format(d));
  const [a, b] = days.map(toHijri);
  if (a.year !== b.year) return `${from} ${a.year} – ${to} ${b.year}`;
  return a.month === b.month ? `${from} ${a.year}` : `${from} – ${to} ${a.year}`;
}
