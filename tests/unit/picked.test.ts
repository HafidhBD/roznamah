import { describe, expect, it } from 'vitest';
import { pickedLabel } from '@/components/plan-builder/picked';

describe('pickedLabel', () => {
  it('puts the Arabic count in the form its number takes', () => {
    expect(pickedLabel('ar', 'field', 1)).toBe('اخترت مجالًا واحدًا');
    expect(pickedLabel('ar', 'field', 2)).toBe('اخترت مجالين');
    expect(pickedLabel('ar', 'audience', 3)).toBe('اخترت 3 فئات');
    expect(pickedLabel('ar', 'field', 10)).toBe('اخترت 10 مجالات');
    expect(pickedLabel('ar', 'field', 14)).toBe('اخترت 14 مجالًا');
    expect(pickedLabel('ar', 'sector', 1)).toBe('اخترت قطاعًا واحدًا');
  });
  it('and the English one', () => {
    expect(pickedLabel('en', 'use', 1)).toBe('You picked one use');
    expect(pickedLabel('en', 'use', 5)).toBe('You picked 5 uses');
  });
});
