import { CalendarDocument } from '@/components/calendar-document/CalendarDocument';
import { DEFAULT_FORMAT } from '@/components/calendar-document/doc';
import { t, type Lang } from '@/i18n';
import type { CalendarSnapshot } from '@/lib/snapshot-core';

/** A4 page width in CSS px (210mm at 96dpi): the scale is the frame width over this. */
const PAGE_PX = 793.7;
const PAGE_RATIO = 297 / 210;
/** How far the cover sits out from under the month page, in px. */
const OFFSET = 28;

/**
 * One printed page, scaled with a fixed transform into a frame `--s` times its real size. The
 * transform box is anchored top-left and sized exactly, so it is the same in RTL and LTR.
 */
function Sheet({ snapshot, page, className }: { snapshot: CalendarSnapshot; page: number; className: string }) {
  return (
    <div
      className={`absolute overflow-hidden rounded-[3px] bg-white shadow-paper ring-1 ring-black/5 ${className}`}
      style={{
        width: `calc(${PAGE_PX}px * var(--s))`,
        height: `calc(${PAGE_PX * PAGE_RATIO}px * var(--s))`,
      }}
    >
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: PAGE_PX, transform: 'scale(var(--s))' }}>
        <CalendarDocument data={snapshot} format={DEFAULT_FORMAT} mode="preview" pages={[page]} />
      </div>
    </div>
  );
}

/**
 * The poster's proof: the visitor's own month page, drawn by the same component that prints, set straight
 * on the purple field with the cover squared up behind it and a giant outlined «12» (the twelve months)
 * behind both. The month shown is the first one holding an occasion, so it is never an empty grid.
 */
export function HeroPreview({ snapshot, lang }: { snapshot: CalendarSnapshot; lang: Lang }) {
  const firstBusy = snapshot.months.findIndex((m) => Object.keys(m.events).length > 0);
  const monthPage = (firstBusy < 0 ? 0 : firstBusy) + 1;
  return (
    <figure
      data-testid="hero-preview"
      className="rz-enter-sheet relative m-0 flex justify-center [animation-delay:240ms] lg:w-[36rem] lg:justify-start"
    >
      <figcaption className="sr-only">{t(lang, 'plan.hero.previewCaption')}</figcaption>
      {/* The wrapper takes the page's direction, so `end` is the outer side in Arabic and English alike;
          the numeral inside is forced LTR so it always reads «12». */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center select-none lg:start-auto lg:end-[-10rem]"
      >
        <span
          dir="ltr"
          className="rz-outline-on-brand block font-display text-[340px] leading-none font-black tracking-[-0.06em] lg:text-[440px]"
        >
          12
        </span>
      </span>
      <div
        aria-hidden
        className="relative select-none [--s:0.32] lg:[--s:0.428]"
        style={{
          width: `calc(${PAGE_PX}px * var(--s) + ${OFFSET}px)`,
          height: `calc(${PAGE_PX * PAGE_RATIO}px * var(--s) + ${OFFSET}px)`,
        }}
      >
        <Sheet snapshot={snapshot} page={0} className="end-0 top-0" />
        <Sheet snapshot={snapshot} page={monthPage} className="start-0 bottom-0" />
      </div>
    </figure>
  );
}
