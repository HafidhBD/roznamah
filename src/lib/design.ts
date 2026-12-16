import { z } from 'zod';

export const FONT_KEYS = ['plex', 'tajawal', 'cairo', 'readex', 'kufi'] as const;
export const TEMPLATE_KEYS = ['photo', 'modern', 'official'] as const;
export type FontKey = (typeof FONT_KEYS)[number];
export type TemplateKey = (typeof TEMPLATE_KEYS)[number];

export type Design = {
  orgNameAr: string;
  orgNameEn: string;
  logoPath: string | null;
  primary: string;
  secondary: string;
  font: FontKey;
  template: TemplateKey;
  title: string;
  subtitle: string;
  showHijri: boolean;
  weekStart: 0 | 1 | 6;
  language: 'ar' | 'en' | 'bi';
  showDescriptions: boolean;
  colorByKind: boolean;
  notesArea: boolean;
  /** Optional contact line printed at the foot of the photo template's pages. */
  website: string;
  xHandle: string;
  instagram: string;
  linkedin: string;
};

export const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const text = z.string().max(120);
const hex = z.string().regex(HEX_COLOR);
/** A single-line contact detail (handle or address). */
const contact = z.string().max(80).regex(/^[^\r\n]*$/);

export const designSchema = z.object({
  orgNameAr: text,
  orgNameEn: text,
  logoPath: z.string().max(300).nullable(),
  primary: hex,
  secondary: hex,
  font: z.enum(FONT_KEYS),
  template: z.enum(TEMPLATE_KEYS),
  title: text,
  subtitle: text,
  showHijri: z.boolean(),
  weekStart: z.union([z.literal(0), z.literal(1), z.literal(6)]),
  language: z.enum(['ar', 'en', 'bi']),
  showDescriptions: z.boolean(),
  colorByKind: z.boolean(),
  notesArea: z.boolean(),
  website: contact,
  xHandle: contact,
  instagram: contact,
  linkedin: contact,
}) satisfies z.ZodType<Design>;

/** Client-writable design fields. The logo path is set only by the logo upload route. */
export const designPatchSchema = designSchema.omit({ logoPath: true }).partial().strict();

export const defaultDesign: Design = {
  orgNameAr: '',
  orgNameEn: '',
  logoPath: null,
  primary: '#662d91',
  secondary: '#d8a54f',
  font: 'plex',
  template: 'photo',
  title: '',
  subtitle: '',
  showHijri: true,
  weekStart: 0,
  language: 'ar',
  showDescriptions: true,
  colorByKind: false,
  notesArea: true,
  website: '',
  xHandle: '',
  instagram: '',
  linkedin: '',
};
