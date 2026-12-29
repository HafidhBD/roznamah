import { describe, expect, it } from 'vitest';
import { HERO_PHOTOS, takeNext, type HeroPhoto } from '@/lib/hero-photos';

/** Runs the hero rotation (outer left, outer right, inner left, inner right) and records each column. */
function run(turns: number) {
  const big = [true, false, false, true];
  const cols = HERO_PHOTOS.slice(0, 4);
  const queue = HERO_PHOTOS.slice(4);
  const seen: { col: number; photo: HeroPhoto }[] = cols.map((photo, col) => ({
    col,
    photo,
  }));
  const order = [0, 3, 1, 2];
  for (let t = 0; t < turns; t++) {
    const col = order[t % 4];
    const next = takeNext(queue, cols[col], big[col]);
    if (!next) continue;
    cols[col] = next;
    seen.push({ col, photo: next });
    expect(new Set(cols.map((p) => p.src)).size).toBe(4);
  }
  return seen;
}

describe('hero photo rotation', () => {
  it('shows all twelve photos', () => {
    expect(HERO_PHOTOS).toHaveLength(12);
    expect(new Set(run(40).map((s) => s.photo.src)).size).toBe(12);
  });

  it('marks the portraits of the Crown Prince (07) and the King (11) as royal', () => {
    expect(HERO_PHOTOS.filter((p) => p.big).map((p) => p.src)).toEqual([
      '/hero/photos/07.webp',
      '/hero/photos/11.webp',
    ]);
  });

  it('opens with the royal portraits in the two big columns', () => {
    const opening = HERO_PHOTOS.slice(0, 4).map((p) => p.src);
    expect(opening[0]).toBe('/hero/photos/07.webp');
    expect(opening[3]).toBe('/hero/photos/11.webp');
  });

  it('keeps the royal portraits to the two big columns', () => {
    const royal = run(200).filter((s) => s.photo.big);
    expect(royal.length).toBeGreaterThan(4);
    for (const s of royal) expect([0, 3]).toContain(s.col);
  });
});
