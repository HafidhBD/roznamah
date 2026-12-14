import { describe, expect, it } from 'vitest';
import { calendarYearLabel } from '@/lib/year-label';

describe('calendarYearLabel', () => {
  it('names one year when the calendar starts in January', () => {
    expect(calendarYearLabel('2027-01-01')).toBe('2027');
    expect(calendarYearLabel('2027-01')).toBe('2027');
  });
  it('names both years when the twelve months cross into the next one', () => {
    expect(calendarYearLabel('2027-03-01')).toBe('2027–2028');
    expect(calendarYearLabel('2026-12-01')).toBe('2026–2027');
  });
});
