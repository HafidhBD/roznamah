import type { Lang } from '@/i18n/core';

type Name = Record<Lang, string>;
const NEUTRAL: [maxLightness: number, name: Name][] = [
  [0.15, { ar: 'أسود', en: 'Black' }],
  [0.92, { ar: 'رمادي', en: 'Gray' }],
  [1, { ar: 'أبيض', en: 'White' }],
];
const HUES: [maxHue: number, name: Name][] = [
  [14, { ar: 'أحمر', en: 'Red' }],
  [36, { ar: 'برتقالي', en: 'Orange' }],
  [50, { ar: 'ذهبي', en: 'Gold' }],
  [68, { ar: 'أصفر', en: 'Yellow' }],
  [165, { ar: 'أخضر', en: 'Green' }],
  [195, { ar: 'فيروزي', en: 'Turquoise' }],
  [250, { ar: 'أزرق', en: 'Blue' }],
  [295, { ar: 'بنفسجي', en: 'Purple' }],
  [345, { ar: 'وردي', en: 'Pink' }],
  [360, { ar: 'أحمر', en: 'Red' }],
];

/** A `#rrggbb` colour as a person would call it, so a swatch is read out as «بنفسجي» and not as its code. */
export function colorName(lang: Lang, hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const light = (max + min) / 2;
  if (d < 0.08) return NEUTRAL.find(([m]) => light <= m)![1][lang];
  const hue = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  if (hue > 14 && hue <= 50 && light < 0.32) return lang === 'ar' ? 'بني' : 'Brown';
  return HUES.find(([m]) => hue <= m)![1][lang];
}
