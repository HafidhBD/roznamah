import { describe, expect, it } from 'vitest';
import { gridDays } from '@/components/calendar-document/doc';
import { monthGrid } from '@/lib/dates/month-grid';

const month = (year: number, month0: number, weekStart: 0 | 1 | 6) => ({
  year,
  month0,
  weeks: monthGrid(year, month0, weekStart),
  events: {},
});

describe('gridDays', () => {
  it('shows only the weeks the month needs, so the page has no empty rows', () => {
    // February 2027 starts on a Monday: five Sunday-first weeks.
    expect(gridDays(month(2027, 1, 0))).toHaveLength(5);
    // February 2026 starts on a Sunday and has 28 days: exactly four weeks.
    expect(gridDays(month(2026, 1, 0))).toHaveLength(4);
    // May 2027 starts on a Saturday: six Sunday-first weeks.
    expect(gridDays(month(2027, 4, 0))).toHaveLength(6);
  });

  it('every week holds at least one day of the month', () => {
    for (const ws of [0, 1, 6] as const)
      for (let m = 0; m < 12; m++) {
        const weeks = gridDays(month(2027, m, ws));
        for (const w of weeks) expect(w.some((d) => d.inMonth)).toBe(true);
        expect(weeks.flat().filter((d) => d.inMonth)).toHaveLength(new Date(Date.UTC(2027, m + 1, 0)).getUTCDate());
      }
  });
});
