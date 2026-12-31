import { describe, expect, it } from 'vitest';
import { fitOccasions, fitPairs } from '@/components/calendar-document/templates/photo';

const list = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ label: `${i + 1} فبراير:`, text: 'اليوم العالمي للأراضي الرطبة.' }));
const pairs = (n: number, en = 'World Wetlands Day') =>
  Array.from({ length: n }, (_, i) => ({ label: `${i + 1}`, ar: 'اليوم العالمي للأراضي الرطبة', en }));

describe('fitOccasions', () => {
  it('keeps the reference size while the list has room', () => {
    expect(fitOccasions(list(5), 'ar')).toMatchObject({ shown: 5, style: { pt: 11 } });
  });

  it('prints smaller rather than leaving occasions out', () => {
    let last = 99;
    for (let n = 1; n <= 16; n++) {
      const { shown, style } = fitOccasions(list(n), 'ar');
      expect(shown).toBe(n);
      expect(style.pt).toBeLessThanOrEqual(last);
      last = style.pt;
    }
  });

  it('cuts only a list that no size can hold', () => {
    const { shown } = fitOccasions(list(60), 'ar');
    expect(shown).toBeGreaterThan(14);
    expect(shown).toBeLessThan(60);
  });
});

describe('fitPairs', () => {
  it('prints a busy bilingual month whole, in smaller type', () => {
    const few = fitPairs(pairs(5));
    const many = fitPairs(pairs(16));
    expect(few.shown).toBe(5);
    expect(many.shown).toBe(16);
    expect(many.style.pt).toBeLessThan(few.style.pt);
  });

  it('gives a row the height of its longer title', () => {
    const long = 'World Engineering Day for Sustainable Development';
    expect(fitPairs(pairs(12, long)).style.pt).toBeLessThan(fitPairs(pairs(12)).style.pt);
  });
});
