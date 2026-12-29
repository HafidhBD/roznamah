/**
 * Calendar fonts, bundled from @fontsource as local files so print rendering never touches the
 * network. Weights: 400 (body), 500 (labels), 700 (headings).
 */
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/500.css';
import '@fontsource/tajawal/700.css';
import '@fontsource/cairo/400.css';
import '@fontsource/cairo/500.css';
import '@fontsource/cairo/700.css';
import '@fontsource/readex-pro/400.css';
import '@fontsource/readex-pro/500.css';
import '@fontsource/readex-pro/700.css';
import '@fontsource/noto-kufi-arabic/400.css';
import '@fontsource/noto-kufi-arabic/500.css';
import '@fontsource/noto-kufi-arabic/700.css';
import '@fontsource/montserrat/200.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/700.css';
import type { FontKey } from '@/lib/design';

const FALLBACK = "'IBM Plex Sans Arabic', 'Noto Kufi Arabic', sans-serif";

export const FONT_FAMILY: Record<FontKey, string> = {
  plex: `'IBM Plex Sans Arabic', ${FALLBACK}`,
  tajawal: `'Tajawal', ${FALLBACK}`,
  cairo: `'Cairo', ${FALLBACK}`,
  readex: `'Readex Pro', ${FALLBACK}`,
  kufi: `'Noto Kufi Arabic', ${FALLBACK}`,
};

/** The formal heading face of the official template, whatever body font is chosen. */
export const KUFI = FONT_FAMILY.kufi;

/*
 * The photo template's text faces. Month names are Thmanyah Serif Display, drawn from outlines
 * (MonthOutline); the reference sets dates and occasions in Bahij TheSansArabic, for which IBM Plex
 * Sans Arabic stands in until licensed files can be bundled. Never declare a face by local name
 * alone: preview and print must use the same files.
 */
export const PHOTO_TEXT = "'IBM Plex Sans Arabic', sans-serif";
export const GEOMETRIC = "'Montserrat', 'IBM Plex Sans Arabic', sans-serif";
