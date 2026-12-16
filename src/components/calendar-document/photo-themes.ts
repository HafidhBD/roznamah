/**
 * The photo template's twelve month themes. Each month has its own photo (public/calendar/photos/
 * MM.jpg, 1-based) and a tint taken from that photo, laid over the frosted panel so white text
 * always reads. A month whose photo is not installed yet falls back to a soft gradient in its tint.
 */

type Theme = {
  /** The frosted panel's tint (and the fallback gradient's base). */
  tint: string;
  /** Lighter top of the fallback gradient. */
  sky: string;
};

const THEMES: Theme[] = [
  { tint: '#6b5a4e', sky: '#c9b8a6' }, // January: warm stone
  { tint: '#8a5a3c', sky: '#e0b48a' }, // February: terracotta
  { tint: '#5f7fa8', sky: '#bcd2ea' }, // March: spring sky
  { tint: '#3d3346', sky: '#a08aa8' }, // April: dusk
  { tint: '#4a4a48', sky: '#b6b2a8' }, // May: slate
  { tint: '#8a7a6a', sky: '#e2d3bd' }, // June: sand
  { tint: '#5e6a3c', sky: '#c3c99a' }, // July: olive
  { tint: '#3c4a3a', sky: '#9fb39a' }, // August: palm
  { tint: '#3d5a6e', sky: '#a7c1cf' }, // September: harbour
  { tint: '#a68a80', sky: '#ecd8cf' }, // October: rose
  { tint: '#3f78a8', sky: '#a9cdea' }, // November: sea
  { tint: '#6e8a7a', sky: '#cbdccf' }, // December: sage
];

/** Months (1–12) whose photo is installed under public/calendar/photos. */
const PHOTO_MONTHS: ReadonlySet<number> = new Set<number>([]);

export type MonthTheme = Theme & { n: number; photo: string | null };

export function monthTheme(month0: number): MonthTheme {
  const n = month0 + 1;
  return {
    ...THEMES[month0],
    n,
    photo: PHOTO_MONTHS.has(n) ? `/calendar/photos/${String(n).padStart(2, '0')}.jpg` : null,
  };
}
