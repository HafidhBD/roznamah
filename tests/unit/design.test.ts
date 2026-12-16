import { describe, expect, it } from 'vitest';
import { defaultDesign, designPatchSchema, designSchema, TEMPLATE_KEYS } from '@/lib/design';

describe('design model', () => {
  it('offers the photo template next to modern and official, and makes it the default', () => {
    expect(TEMPLATE_KEYS).toEqual(['photo', 'modern', 'official']);
    expect(defaultDesign.template).toBe('photo');
  });

  it('carries optional contact details, empty by default', () => {
    expect(defaultDesign).toMatchObject({ website: '', xHandle: '', instagram: '', linkedin: '' });
    expect(designSchema.safeParse(defaultDesign).success).toBe(true);
  });

  it('accepts short contact details and rejects long or multi-line ones', () => {
    expect(designPatchSchema.safeParse({ website: 'www.example.sa', xHandle: 'org_sa' }).success).toBe(true);
    expect(designPatchSchema.safeParse({ instagram: 'x'.repeat(81) }).success).toBe(false);
    expect(designPatchSchema.safeParse({ linkedin: 'a\nb' }).success).toBe(false);
  });
});
