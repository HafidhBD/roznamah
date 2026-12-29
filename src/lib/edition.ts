/**
 * The edition the site is about: the hero, the cover artwork and the photographs all say this year, so a new
 * calendar starts in its January, during the year itself too. Raise it together with the next artwork.
 */
export const EDITION_YEAR = 2027;
export const DEFAULT_START_MONTH = `${EDITION_YEAR}-01-01`;

/** The months a calendar may start in: twelve from today, plus the edition's January and `current`. */
export function startMonths(now: Date, current: string): string[] {
  const next12 = Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1)).toISOString().slice(0, 10),
  );
  return [...new Set([...next12, `${now.getUTCFullYear() + 1}-01-01`, DEFAULT_START_MONTH, current])].sort();
}
