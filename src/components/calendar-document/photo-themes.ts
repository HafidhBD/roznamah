/**
 * The photo template's twelve month themes. Each month has its own photo (public/calendar/photos,
 * MM.jpg, 1-based; its right half arrives already frosted) and a tint taken from that frosted half, laid over the frosted panel so white text
 * always reads. A month whose photo is not installed yet falls back to a soft gradient in its tint.
 * Months that carry a partner's logo in the reference calendar show it at the foot of the photo
 * (public/calendar/logos/MM.webp, already in the reference's white or colour treatment). On paper and in the digital
 * PDF the `drawn` ones are outlines (MM.svg), sharp at any size; the studio's preview keeps the small pictures.
 *
 * Each picture comes in three weights: `full` for paper (2828×4000, 342 dots an inch on A4); `phone` for the digital PDF, every pixel of `full` a little
 * more compressed, since it is read zoomed in; and `light`, smaller, for the studio's preview. They are JPEGs because Chromium puts a JPEG in the PDF as it is, and unpacks anything else.
 */
export type ArtWeight = 'full' | 'phone' | 'light';

export const photoSrc = (weight: ArtWeight, name: string) => `/calendar/photos/${weight}/${name}.jpg`;

type Theme = {
  /** The frosted panel's tint (and the fallback gradient's base). */
  tint: string;
  /** Lighter top of the fallback gradient. */
  sky: string;
  /** How strongly the tint covers the panel, top and bottom (%): light photos need more for white text. */
  shade?: [number, number];
  /** The partner logo on the photo: its name (alt text) and printed width in mm, from the reference. */
  logo?: { name: string; width: number; drawn?: true };
};

const THEMES: Theme[] = [
  { tint: '#5b5347', sky: '#c9b8a6', logo: { name: 'المسار الرياضي', width: 62 } }, // January: a green Riyadh boulevard at dusk
  { tint: '#53504f', sky: '#e0b48a', shade: [30, 46] }, // February: Founding Day dress, mud-brick tower
  { tint: '#3e4c64', sky: '#bcd2ea', shade: [30, 46] }, // March: the flag against the sky
  { tint: '#323243', sky: '#a08aa8', logo: { name: 'القدية', width: 34, drawn: true } }, // April: Qiddiya by night
  { tint: '#56514c', sky: '#b6b2a8', logo: { name: 'السودة للتطوير', width: 56, drawn: true } }, // May: a stone hotel in the southern highlands
  { tint: '#58524a', sky: '#e2d3bd', shade: [30, 46] }, // June: the Crown Prince at council
  { tint: '#4d4a33', sky: '#c3c99a', logo: { name: 'حديقة الملك سلمان', width: 38 } }, // July: a park in green and gold
  { tint: '#433d2b', sky: '#9fb39a', logo: { name: 'المربع الجديد', width: 43, drawn: true } }, // August: the Murabba cube at dusk
  { tint: '#565a48', sky: '#a7c1cf' }, // September: the King at council
  { tint: '#5e4d44', sky: '#ecd8cf', shade: [30, 46], logo: { name: 'أكتوبر الوردي', width: 54 } }, // October: the pink ribbon
  { tint: '#375a6b', sky: '#a9cdea', logo: { name: 'نيوم', width: 30 } }, // November: the Red Sea coast
  { tint: '#50574b', sky: '#cbdccf', logo: { name: 'هيئة تطوير الدرعية', width: 33, drawn: true } }, // December: At-Turaif, Diriyah
];

/** Months (1–12) whose photo is installed under public/calendar/photos. */
const PHOTO_MONTHS: ReadonlySet<number> = new Set<number>([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

export type MonthTheme = Required<Omit<Theme, 'logo'>> & {
  n: number;
  photo: string | null;
  logo: { src: string; name: string; width: number } | null;
};

function logoSrc(weight: ArtWeight, mm: string, drawn?: true) {
  if (drawn && weight !== 'light') return `/calendar/logos/${mm}.svg`;
  return `/calendar/logos/${weight === 'full' ? '' : `${weight}/`}${mm}.webp`;
}

export function monthTheme(month0: number, weight: ArtWeight): MonthTheme {
  const n = month0 + 1;
  const mm = String(n).padStart(2, '0');
  const { logo, ...theme } = THEMES[month0];
  return {
    shade: [12, 34],
    ...theme,
    n,
    photo: PHOTO_MONTHS.has(n) ? photoSrc(weight, mm) : null,
    logo: logo ? { name: logo.name, width: logo.width, src: logoSrc(weight, mm, logo.drawn) } : null,
  };
}
