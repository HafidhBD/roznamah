import { describe, expect, it } from 'vitest';
import { fitOccasions } from '@/components/calendar-document/templates/photo';

const entry = (n: number, text2 = '') => ({ label: `${n} فبراير:`, text: 'اليوم العالمي للأراضي الرطبة.', text2 });
const list = (n: number, text2?: string) => Array.from({ length: n }, (_, i) => entry(i + 1, text2));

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
    expect(fitOccasions(list(14, 'World Wetlands Day.'), 'ar').shown).toBe(14);
  });

  it('cuts only a list that no size can hold', () => {
    const { shown } = fitOccasions(list(60), 'ar');
    expect(shown).toBeGreaterThan(14);
    expect(shown).toBeLessThan(60);
  });
});
