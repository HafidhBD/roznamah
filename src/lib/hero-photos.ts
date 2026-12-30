/**
 * The hero photos, already framed and tinted (rounded card, purple wash, raised tab). Big and small columns
 * share one aspect ratio, so a photo fits either; `big` keeps a photo to the two big columns that stand in
 * front of the ribbon (the portraits of the King and the Crown Prince), and they open the page there.
 */
export type HeroPhoto = { src: string; big?: true };

/** The same photo at a phone's size (260 px wide) beside the full one; `sizes` picks between them. */
export const heroSrcSet = (src: string) => `${src.replace('/photos/', '/photos/phone/')} 260w, ${src} 454w`;
export const HERO_SIZES = '(max-width: 47.99rem) 22vw, 454px';

const photo = (n: number, big?: true): HeroPhoto => ({
  src: `/hero/photos/${String(n).padStart(2, '0')}.webp`,
  ...(big && { big }),
});

export const HERO_PHOTOS: HeroPhoto[] = [
  // The page opens on the two portraits in the big columns: the Crown Prince on the left, the King on the
  // right (the first side in Arabic). Order here is the opening layout: big left, small left, small right, big right.
  photo(7, true),
  photo(1),
  photo(2),
  photo(11, true),
  photo(3),
  photo(4),
  photo(5),
  photo(6),
  photo(8),
  photo(9),
  photo(10),
  photo(12),
];

/**
 * The photo a column changes to: the first one waiting in the queue that the column may hold (a `big` photo
 * only in a big column). It leaves the queue and the column's outgoing photo joins its end, so every photo
 * comes round in turn and none shows twice at once. Null when no waiting photo fits the column.
 */
export function takeNext(queue: HeroPhoto[], outgoing: HeroPhoto, bigColumn: boolean): HeroPhoto | null {
  const i = queue.findIndex((p) => bigColumn || !p.big);
  if (i < 0) return null;
  const [next] = queue.splice(i, 1);
  queue.push(outgoing);
  return next;
}
