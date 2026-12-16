/**
 * The photo template's twelve month themes. Each month has its own photo (public/calendar/photos/
 * MM.webp, 1-based; its right half arrives already frosted) and a tint taken from that frosted half, laid over the frosted panel so white text
 * always reads. A month whose photo is not installed yet falls back to a soft gradient in its tint.
 */

type Theme = {
  /** The frosted panel's tint (and the fallback gradient's base). */
  tint: string;
  /** Lighter top of the fallback gradient. */
  sky: string;
  /** How strongly the tint covers the panel, top and bottom (%): light photos need more for white text. */
  shade?: [number, number];
};

const THEMES: Theme[] = [
  { tint: '#5b5347', sky: '#c9b8a6' }, // January: a green Riyadh boulevard at dusk
  { tint: '#53504f', sky: '#e0b48a', shade: [30, 46] }, // February: Founding Day dress, mud-brick tower
  { tint: '#3e4c64', sky: '#bcd2ea', shade: [30, 46] }, // March: the flag against the sky
  { tint: '#323243', sky: '#a08aa8' }, // April: Qiddiya by night
  { tint: '#56514c', sky: '#b6b2a8' }, // May: a stone hotel in the southern highlands
  { tint: '#58524a', sky: '#e2d3bd', shade: [30, 46] }, // June: the Crown Prince at council
  { tint: '#4d4a33', sky: '#c3c99a' }, // July: a park in green and gold
  { tint: '#433d2b', sky: '#9fb39a' }, // August: the Murabba cube at dusk
  { tint: '#565a48', sky: '#a7c1cf' }, // September: the King at council
  { tint: '#5e4d44', sky: '#ecd8cf', shade: [30, 46] }, // October: the pink ribbon
  { tint: '#375a6b', sky: '#a9cdea' }, // November: the Red Sea coast
  { tint: '#50574b', sky: '#cbdccf' }, // December: At-Turaif, Diriyah
];

/** Months (1–12) whose photo is installed under public/calendar/photos. */
const PHOTO_MONTHS: ReadonlySet<number> = new Set<number>([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

export type MonthTheme = Required<Theme> & { n: number; photo: string | null };

export function monthTheme(month0: number): MonthTheme {
  const n = month0 + 1;
  return {
    shade: [12, 34],
    ...THEMES[month0],
    n,
    photo: PHOTO_MONTHS.has(n) ? `/calendar/photos/${String(n).padStart(2, '0')}.webp` : null,
  };
}
