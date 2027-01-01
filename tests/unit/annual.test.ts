import { afterAll, describe, expect, it } from 'vitest';
import { sql } from '@/db/client';
import { eventsSeed } from '@/db/seed/events';
import { ANNUAL_LANGS, ANNUAL_SLUGS, annualLangOf, annualPrintId, annualSnapshot } from '@/lib/annual';

afterAll(() => sql.end());

describe('the annual calendar', () => {
  it('names only occasions the library has, each once', () => {
    const library = new Set(eventsSeed.map((e) => e.slug));
    expect(ANNUAL_SLUGS.filter((s) => !library.has(s))).toEqual([]);
    expect(new Set(ANNUAL_SLUGS).size).toBe(ANNUAL_SLUGS.length);
  });

  it("is Waves' design for the edition's year, with every main occasion on its day", async () => {
    const { design, startMonth, months } = await annualSnapshot('ar');
    expect(startMonth).toBe('2027-01-01');
    expect(design).toMatchObject({ template: 'photo', language: 'ar', showHijri: true });
    const days = Object.assign({}, ...months.map((m) => m.events)) as (typeof months)[number]['events'];
    const all = new Set(Object.values(days).flatMap((list) => list.map((e) => e.id)));
    expect(all.size).toBe(ANNUAL_SLUGS.length + 9);
    expect(
      months.every((m) => Object.keys(m.events).length > 0),
      'no month is left empty',
    ).toBe(true);

    const on = (iso: string) => (days[iso] ?? []).map((e) => e.titleAr);
    expect(on('2027-01-23')).toEqual(['ذكرى بيعة خادم الحرمين الشريفين بالميلادي']);
    expect(on('2027-02-22')).toEqual(['يوم التأسيس']);
    expect(on('2027-02-25')).toEqual(['اليوم الوطني الكويتي']);
    expect(on('2027-06-21')).toContain('ذكرى بيعة سمو ولي العهد بالميلادي');
    expect(on('2027-09-23')).toEqual(['اليوم الوطني']);
    expect(on('2027-11-20')).toContain('اليوم الوطني العُماني');
    // By the Umm al-Qura calendar: 26 Ramadan 1448 and 10 Muharram 1449, marked as estimated until they are seen.
    expect(days['2027-03-05'][0]).toMatchObject({ titleAr: 'ذكرى بيعة سمو ولي العهد بالهجري', status: 'estimated' });
    expect(days['2027-06-15'][0]).toMatchObject({ titleAr: 'يوم عاشوراء', status: 'estimated' });
  });

  it('has a print address of its own for each language, and no other', () => {
    for (const lang of ANNUAL_LANGS) expect(annualLangOf(annualPrintId(lang))).toBe(lang);
    for (const id of ['annual-fr', 'annual-', 'ar', '00000000-0000-4000-8000-0000000000ff'])
      expect(annualLangOf(id)).toBeNull();
  });
});
