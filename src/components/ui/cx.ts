/** Joins class names, skipping falsy parts. */
export const cx = (...c: (string | false | null | undefined)[]): string => c.filter(Boolean).join(' ');

/** Shared focus ring: brand, 2px, 2px offset (spec §7.1). */
export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
