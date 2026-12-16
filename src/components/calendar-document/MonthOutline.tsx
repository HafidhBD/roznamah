import { MONTH_OUTLINES } from './month-outlines';

/**
 * A month name drawn from its Thmanyah Serif Display outlines (see scripts/outline-month-names.mts).
 * The <title> keeps the word as the element's text and accessible name, while the shapes print
 * the same in the preview and the PDF without the font file ever leaving the designer's machine.
 * Its height is the face's full line (ascent + descent) in em, so it sizes with font-size.
 */
export function MonthOutline({ lang, month0, name }: { lang: 'ar' | 'en'; month0: number; name: string }) {
  const set = MONTH_OUTLINES[lang];
  const word = set.names[month0];
  const line = set.ascent + set.descent;
  return (
    <svg
      data-outline
      role="img"
      aria-label={name}
      viewBox={`0 ${-set.ascent} ${word.width} ${line}`}
      style={{ height: `${line / set.upem}em`, width: `${word.width / set.upem}em` }}
      fill="currentColor"
    >
      <title>{name}</title>
      {/* Fixed artwork generated from the licensed font, never user input. */}
      <g dangerouslySetInnerHTML={{ __html: word.svg }} />
    </svg>
  );
}
