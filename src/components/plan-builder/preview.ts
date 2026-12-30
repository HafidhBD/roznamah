import type { Lang } from '@/i18n/core';
import { spanMonths } from '@/components/calendar/util';
import type { Recommendation, Selections } from '@/lib/recommend';

/** What the live calendar beside the questions needs of a suggestion, in the page's language. */
export type PreviewItem = { id: string; title: string; high: boolean; starts: string[] };
export type Preview = {
  /** Best fit first. */
  items: PreviewItem[];
  /** False while nothing but the national and religious occasions, which every calendar has, can be suggested. */
  matched: boolean;
};

export const toPreview = (lang: Lang, sel: Selections, recs: Recommendation[]): Preview => ({
  matched: sel.fields.length + sel.audiences.length + sel.uses.length > 0,
  items: recs.map((r) => ({
    id: r.eventId,
    title: lang === 'en' ? r.titleEn : r.titleAr,
    high: r.band === 'high',
    starts: r.occurrences.map((o) => o.start),
  })),
});

export type PreviewMonth = {
  year: number;
  month0: number;
  count: number;
  high: number;
  /** The best fitting occasions of the month, by date. */
  top: { id: string; date: string; title: string }[];
};

const TOP = 5;

export function previewMonths(items: PreviewItem[], startMonth: string): PreviewMonth[] {
  return spanMonths(startMonth).map(({ year, month0, key }) => {
    const here = items.flatMap((i) => {
      const date = i.starts.find((s) => s.startsWith(key));
      return date ? [{ id: i.id, date, title: i.title, high: i.high }] : [];
    });
    return {
      year,
      month0,
      count: here.length,
      high: here.filter((i) => i.high).length,
      top: here
        .slice(0, TOP)
        .map(({ id, date, title }) => ({ id, date, title }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    };
  });
}

/** The month the calendar opens on: the one with most strong matches, the earliest of equals. */
export const fullestMonth = (months: PreviewMonth[]): number =>
  months.reduce((best, m) => (m.high > best.high ? m : best)).month0;
