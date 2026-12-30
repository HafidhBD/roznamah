import { describe, expect, it } from 'vitest';
import { fullestMonth, previewMonths, toPreview, type PreviewItem } from '@/components/plan-builder/preview';
import { hijriMonths } from '@/lib/dates/hijri';

const item = (id: string, high: boolean, ...starts: string[]): PreviewItem => ({ id, title: id, high, starts });

describe('the live calendar', () => {
  // Best fit first, as they are suggested.
  const items = [
    item('a', true, '2027-03-20'),
    item('b', true, '2027-03-02'),
    item('c', true, '2027-02-22'),
    ...['d', 'e', 'f', 'g'].map((id, i) => item(id, false, `2027-03-1${i}`)),
    item('next-year', true, '2028-01-05'),
  ];

  it('counts each month and names its five best by date', () => {
    const months = previewMonths(items, '2027-01-01');
    expect(months.map((m) => m.count)).toEqual([0, 1, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(months[2].top.map((e) => e.id)).toEqual(['b', 'd', 'e', 'f', 'a']);
  });

  it('follows the start month across the new year', () => {
    const months = previewMonths(items, '2027-03-01');
    expect(months[0]).toMatchObject({ year: 2027, month0: 2, count: 6 });
    expect(months[10]).toMatchObject({ year: 2028, month0: 0, count: 1 });
  });

  it('opens on the month with most strong matches, the earliest of equals', () => {
    expect(fullestMonth(previewMonths(items, '2027-01-01'))).toBe(2);
    expect(fullestMonth(previewMonths([], '2027-01-01'))).toBe(0);
  });

  it('knows when nothing but the fixed occasions can match', () => {
    const none = { sector: 'private', fields: [], audiences: [], uses: [] };
    expect(toPreview('ar', none, []).matched).toBe(false);
    expect(toPreview('ar', { ...none, uses: ['event'] }, []).matched).toBe(true);
  });
});

describe('the Hijri months of a month', () => {
  it('writes a shared year once', () => {
    expect(hijriMonths('ar', 2027, 1)).toBe('شعبان – رمضان 1448');
    expect(hijriMonths('ar', 2027, 5)).toMatch(/1448 – .*1449/);
  });
});
