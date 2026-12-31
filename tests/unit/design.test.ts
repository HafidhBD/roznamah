import { describe, expect, it } from 'vitest';
import { defaultDesign, designPatchSchema, houseDesign, TEMPLATE_KEYS } from '@/lib/design';

describe('design model', () => {
  it('offers the photo template next to modern and official, and makes it the default', () => {
    expect(TEMPLATE_KEYS).toEqual(['photo', 'modern', 'official']);
    expect(defaultDesign.template).toBe('photo');
  });

  it('lets a customer set how the calendar reads, and nothing of how it looks', () => {
    const reads = { language: 'bi', weekStart: 6, showHijri: false, showDescriptions: false };
    expect(designPatchSchema.safeParse(reads).success).toBe(true);
    for (const look of [
      { orgNameAr: 'جهة' },
      { title: 'عنوان' },
      { primary: '#112233' },
      { font: 'cairo' },
      { template: 'official' },
      { logoPath: 'a/b.png' },
      { website: 'example.com' },
    ])
      expect(designPatchSchema.safeParse(look).success, JSON.stringify(look)).toBe(false);
  });

  it("prints Waves' design whatever an older draft has stored", () => {
    const old = {
      orgNameAr: 'جهة',
      logoPath: 'a/b.png',
      primary: '#112233',
      template: 'official',
      language: 'en',
    } as const;
    expect(houseDesign(old)).toEqual({ ...defaultDesign, language: 'en' });
    expect(houseDesign()).toEqual(defaultDesign);
  });
});
