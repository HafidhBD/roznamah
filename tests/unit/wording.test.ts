import { describe, expect, it } from 'vitest';
import { splitCount, tn } from '@/i18n/core';
import { colorName } from '@/lib/color-names';
import { dateRange } from '@/lib/dates/labels';
import { fileName } from '@/lib/downloads';
import { DIGITAL_FORMAT, decodePageFormat, encodePageFormat, pageFormatSchema } from '@/lib/print-sizes';

describe('counted messages', () => {
  it('gives the Arabic noun the form its number takes', () => {
    const count = (n: number) => tn('ar', 'calendar.count.short', n);
    expect([1, 2, 3, 10, 11, 99, 100, 103].map(count)).toEqual([
      'مناسبة واحدة',
      'مناسبتان',
      '3 مناسبات',
      '10 مناسبات',
      '11 مناسبة',
      '99 مناسبة',
      '100 مناسبة',
      '103 مناسبات',
    ]);
  });

  it('and the English one', () => {
    expect([1, 2].map((n) => tn('en', 'calendar.count.short', n))).toEqual(['1 occasion', '2 occasions']);
  });

  it('parts the figure from its words only when there is one', () => {
    expect(splitCount('12 مناسبة', 12)).toEqual(['12', 'مناسبة']);
    expect(splitCount('مناسبتان', 2)).toEqual([null, 'مناسبتان']);
  });
});

describe('date ranges', () => {
  it('names a shared month once', () => {
    expect(dateRange('ar', '2027-03-09', '2027-03-11')).toBe('9–11 مارس');
    expect(dateRange('en', '2027-03-09', '2027-03-11')).toBe('9–11 March');
    expect(dateRange('en', '2027-03-30', '2027-04-02')).toMatch(/^30 March.*2 April$/);
    expect(dateRange('ar', '2027-03-09', '2027-03-09')).toBe('9 مارس');
  });
});

describe('colour names', () => {
  it('says the colour instead of its code', () => {
    expect(colorName('ar', '#662d91')).toBe('بنفسجي');
    expect(colorName('en', '#1f7a4d')).toBe('Green');
    expect(colorName('en', '#ffffff')).toBe('White');
  });
});

describe('the digital version', () => {
  it('is a format of its own, without bleed', () => {
    expect(decodePageFormat(encodePageFormat(DIGITAL_FORMAT))).toEqual(DIGITAL_FORMAT);
    expect(fileName(DIGITAL_FORMAT)).toBe('roznamah-digital.pdf');
    expect(pageFormatSchema.safeParse({ ...DIGITAL_FORMAT, bleed: true }).success).toBe(false);
  });
});
