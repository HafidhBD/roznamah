/**
 * The annual calendar: Waves' own ready-made edition with the year's main occasions, downloaded from the home
 * page in one press. The worker keeps one printed file per language in FILES_DIR/annual and prints it again when
 * the library's dates change, so a corrected Eid reaches it too.
 */
import { stat } from 'node:fs/promises';
import path from 'node:path';
import type { EventRow } from '@/db/schema';
import { defaultDesign, houseDesign } from '@/lib/design';
import { filesDir } from '@/lib/downloads';
import { eventView, listLibraryEventViews } from '@/lib/draft';
import { DEFAULT_START_MONTH, EDITION_YEAR } from '@/lib/edition';
import { DEFAULT_FORMAT } from '@/lib/print-sizes';
import { assembleSnapshot, type CalendarSnapshot } from '@/lib/snapshot-core';

export const ANNUAL_LANGS = ['ar', 'en'] as const;
export type AnnualLang = (typeof ANNUAL_LANGS)[number];
export const isAnnualLang = (s: string): s is AnnualLang => (ANNUAL_LANGS as readonly string[]).includes(s);

/** For paper, like a customer's own A4 file. */
export const ANNUAL_FORMAT = DEFAULT_FORMAT;

/**
 * The main occasions, by library slug: those of Waves' 2026 calendar that the library holds, with the new year and the
 * two national initiatives. One the admin turns off leaves the calendar too.
 */
export const ANNUAL_SLUGS = [
  // January, February
  'gregorian-new-year',
  'education-day',
  'cancer-day',
  'ramadan-start',
  'radio-day',
  'mother-language-day',
  'founding-day',
  // March
  'obesity-day',
  'women-day',
  'eid-al-fitr',
  'flag-day',
  'happiness-day',
  'down-syndrome-day',
  'mothers-day',
  'water-day',
  'social-responsibility-day',
  'saudi-green-initiative-day',
  // April
  'autism-day',
  'health-day',
  'heritage-day',
  'creativity-innovation-day',
  'earth-day',
  'book-day',
  'vision-2030-anniversary',
  'ip-day',
  'world-design-day',
  'safety-work-day',
  // May, June
  'labour-day',
  'nurses-day',
  'arafah-day',
  'eid-al-adha',
  'cultural-diversity-day',
  'no-tobacco-day',
  'parents-day',
  'environment-day',
  'hijri-new-year',
  'blood-donor-day',
  'fathers-day',
  'social-media-day',
  // July, August
  'chocolate-day',
  'pr-day',
  'emoji-day',
  'friendship-day',
  'sisters-day',
  'youth-day',
  'humanitarian-day',
  'photography-day',
  'entrepreneurs-day',
  // September
  'bayah-anniversary',
  'charity-day',
  'literacy-day',
  'patient-safety-day',
  'peace-day',
  'national-day',
  'tourism-day',
  'heart-day',
  'translation-day',
  // October
  'older-persons-day',
  'coffee-day',
  'animal-day',
  'teachers-day',
  'mental-health-day',
  'world-food-day',
  'cities-day',
  // November, December
  'diabetes-day',
  'tolerance-day',
  'mens-day',
  'children-day',
  'television-day',
  'disability-day',
  'volunteer-day',
  'civil-aviation-day',
  'anti-corruption-day',
  'human-rights-day',
  'arabic-language-day',
] as const;

type Extra = Pick<EventRow, 'slug' | 'titleAr' | 'titleEn' | 'kind'> & {
  on: { g: [number, number] } | { h: [number, number] };
};
/**
 * Occasions of the 2026 calendar that the library does not hold. They are kept here, and not added to it, because the
 * library is what every customer is offered. `on` is a month and a day, Gregorian or Hijri.
 */
const EXTRA: Extra[] = [
  {
    slug: 'bayah-gregorian',
    titleAr: 'ذكرى بيعة خادم الحرمين الشريفين بالميلادي',
    titleEn: 'Pledge of Allegiance to the Custodian of the Two Holy Mosques (Gregorian date)',
    kind: 'national',
    on: { g: [1, 23] },
  },
  {
    slug: 'crown-prince-bayah-hijri',
    titleAr: 'ذكرى بيعة سمو ولي العهد بالهجري',
    titleEn: 'Pledge of Allegiance to the Crown Prince (Hijri date)',
    kind: 'national',
    on: { h: [9, 26] },
  },
  {
    slug: 'crown-prince-bayah-gregorian',
    titleAr: 'ذكرى بيعة سمو ولي العهد بالميلادي',
    titleEn: 'Pledge of Allegiance to the Crown Prince (Gregorian date)',
    kind: 'national',
    on: { g: [6, 21] },
  },
  { slug: 'ashura', titleAr: 'يوم عاشوراء', titleEn: 'Ashura', kind: 'religious', on: { h: [1, 10] } },
  // «international»: the national colour on a day is for the Kingdom's own.
  {
    slug: 'kuwait-national-day',
    titleAr: 'اليوم الوطني الكويتي',
    titleEn: 'Kuwait National Day',
    kind: 'international',
    on: { g: [2, 25] },
  },
  {
    slug: 'oman-national-day',
    titleAr: 'اليوم الوطني العُماني',
    titleEn: 'Oman National Day',
    kind: 'international',
    on: { g: [11, 20] },
  },
  {
    slug: 'uae-national-day',
    titleAr: 'اليوم الوطني الإماراتي',
    titleEn: 'UAE National Day',
    kind: 'international',
    on: { g: [12, 2] },
  },
  {
    slug: 'bahrain-national-day',
    titleAr: 'اليوم الوطني البحريني',
    titleEn: 'Bahrain National Day',
    kind: 'international',
    on: { g: [12, 16] },
  },
  {
    slug: 'qatar-national-day',
    titleAr: 'اليوم الوطني القطري',
    titleEn: 'Qatar National Day',
    kind: 'international',
    on: { g: [12, 18] },
  },
];

/** An occasion kept here, in the shape the library's own rows have. */
function extraRow({ on, ...row }: Extra): EventRow {
  const [month, day] = 'g' in on ? on.g : on.h;
  const gregorian = 'g' in on;
  return {
    ...row,
    id: row.slug,
    descriptionAr: '',
    descriptionEn: '',
    recurrence: gregorian ? 'gregorian_fixed' : 'hijri_fixed',
    gMonth: gregorian ? month : null,
    gDay: gregorian ? day : null,
    hMonth: gregorian ? null : month,
    hDay: gregorian ? null : day,
    durationDays: 1,
    icon: null,
    color: row.kind === 'national' ? '#1f7a4a' : null,
    contentIdeaAr: null,
    contentIdeaEn: null,
    prepDays: 0,
    sourceName: null,
    sourceUrl: null,
    active: true,
    updatedAt: new Date(0),
  };
}

/** Its id on the print route, where a customer's calendar has its download's UUID. */
export const annualPrintId = (lang: AnnualLang) => `annual-${lang}`;
export function annualLangOf(printId: string): AnnualLang | null {
  const lang = printId.startsWith('annual-') ? printId.slice('annual-'.length) : '';
  return isAnnualLang(lang) ? lang : null;
}

export async function annualSnapshot(lang: AnnualLang): Promise<CalendarSnapshot> {
  const library = await listLibraryEventViews(ANNUAL_SLUGS, DEFAULT_START_MONTH, lang);
  const extra = EXTRA.map((e) => eventView(e.slug, extraRow(e), [], DEFAULT_START_MONTH, lang, defaultDesign.primary));
  return assembleSnapshot(
    houseDesign({ ...defaultDesign, language: lang }),
    DEFAULT_START_MONTH,
    [...library, ...extra],
    null,
  );
}

// Not a UUID, so the retention job (which only deletes downloads) never touches it.
export const annualPath = (lang: AnnualLang) =>
  path.join(/*turbopackIgnore: true*/ filesDir(), 'annual', `${EDITION_YEAR}-${lang}.pdf`);

/** The name it is saved under on the visitor's device. */
export const annualFileName = (lang: AnnualLang) =>
  lang === 'ar' ? `تقويم ويفز السنوي ${EDITION_YEAR}.pdf` : `Waves Annual Calendar ${EDITION_YEAR}.pdf`;

/** False until the worker has printed it for the first time: the home page then leaves the button out. */
export const annualReady = (lang: AnnualLang) =>
  stat(annualPath(lang)).then(
    (s) => s.isFile() && s.size > 0,
    () => false,
  );
