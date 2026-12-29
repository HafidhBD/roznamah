import { describe, expect, it } from 'vitest';
import { DEFAULT_START_MONTH, startMonths } from '@/lib/edition';

describe('the start month', () => {
  it('defaults to January 2027, and stays on offer after 2027 has begun', () => {
    expect(DEFAULT_START_MONTH).toBe('2027-01-01');
    for (const today of ['2026-12-29', '2027-01-01', '2027-06-15'])
      expect(startMonths(new Date(`${today}T09:00:00Z`), DEFAULT_START_MONTH)).toContain('2027-01-01');
  });
  it('offers twelve months from today and next January, sorted and once each', () => {
    const months = startMonths(new Date('2027-06-15T09:00:00Z'), '2027-06-01');
    expect(months).toHaveLength(13);
    expect(months[0]).toBe('2027-01-01');
    expect(months).toContain('2028-01-01');
    expect(months.at(-1)).toBe('2028-05-01');
  });
});
