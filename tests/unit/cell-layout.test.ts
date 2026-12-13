import { describe, expect, it } from 'vitest';
import { cellLayout } from '@/components/calendar-document/primitives';

const TITLE = 2.75;
const SECOND = 2.4;
const GAP = 0.6;
const MORE = 2.6;

/** Height the laid-out labels take, in mm, using the same line metrics the layout uses. */
function used(l: ReturnType<typeof cellLayout>, bilingual: boolean, variant: 'pill' | 'line') {
  const pad = variant === 'pill' ? 1 : 0.2;
  let h = 0;
  for (let i = 0; i < l.shown; i++) h += pad + l.clamps[i] * TITLE + (bilingual ? l.seconds[i] * SECOND : 0) + GAP;
  return h + (l.more ? MORE + GAP : 0);
}

describe('cellLayout', () => {
  it('lets a lone bilingual occasion wrap its second-language name instead of cutting it', () => {
    const l = cellLayout(1, true, 'pill', 14.8);
    expect(l.seconds[0]).toBe(2);
  });

  it('keeps one second-language line when the cell is crowded', () => {
    const l = cellLayout(2, true, 'pill', 14.8);
    expect(l.shown).toBe(2);
    expect(l.seconds.every((s) => s === 1)).toBe(true);
  });

  it('never lays out more than the cell budget', () => {
    for (const variant of ['pill', 'line'] as const)
      for (const bilingual of [true, false])
        for (const budget of [10.9, 14.8, 18.3, 22.2, 26.1])
          for (let n = 1; n <= 8; n++) {
            const l = cellLayout(n, bilingual, variant, budget);
            expect(used(l, bilingual, variant), `${variant} ${bilingual} ${budget} ${n}`).toBeLessThanOrEqual(
              budget + GAP + 1e-9,
            );
          }
  });
});
