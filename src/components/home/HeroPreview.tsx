import { CalendarDocument } from '@/components/calendar-document/CalendarDocument';
import { DEFAULT_FORMAT } from '@/components/calendar-document/doc';
import { t, type Lang } from '@/i18n';
import type { CalendarSnapshot } from '@/lib/snapshot-core';

/** A4 page width in CSS px (210mm at 96dpi): the scale is the frame width over this. */
const PAGE_PX = 793.7;
const PAGE_RATIO = 297 / 210;

/**
 * One printed page, scaled with a fixed transform into a frame `--s` times its real size. The
 * transform box is anchored top-left and sized exactly, so it is the same in RTL and LTR.
 */
function Sheet({ snapshot, page, className }: { snapshot: CalendarSnapshot; page: number; className: string }) {
  return (
    <div
      className={`absolute overflow-hidden rounded-[3px] bg-white ring-1 ring-black/5 ${className}`}
      style={{ width: `calc(${PAGE_PX}px * var(--s))`, height: `calc(${PAGE_PX * PAGE_RATIO}px * var(--s))` }}
    >
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: PAGE_PX, transform: 'scale(var(--s))' }}>
        <CalendarDocument data={snapshot} format={DEFAULT_FORMAT} mode="preview" pages={[page]} />
      </div>
    </div>
  );
}

/**
 * The home hero's proof: the visitor's own cover and a month page, drawn by the same component that
 * prints. The month shown is the first one holding an occasion, so it is never an empty grid.
 */
export function HeroPreview({ snapshot, lang }: { snapshot: CalendarSnapshot; lang: Lang }) {
  const firstBusy = snapshot.months.findIndex((m) => Object.keys(m.events).length > 0);
  const monthPage = (firstBusy < 0 ? 0 : firstBusy) + 1;
  return (
    <figure data-testid="hero-preview" className="m-0 flex justify-center">
      <figcaption className="sr-only">{t(lang, 'plan.hero.previewCaption')}</figcaption>
      <div
        aria-hidden
        className="relative h-[calc(1122.5px*var(--s)*1.16)] w-[calc(793.7px*var(--s)*1.62)] select-none [--s:0.252] lg:[--s:0.235]"
      >
        <Sheet snapshot={snapshot} page={0} className="start-0 top-0 shadow-raised" />
        <Sheet
          snapshot={snapshot}
          page={monthPage}
          className="end-0 bottom-0 rotate-[3deg] shadow-paper rtl:-rotate-[3deg]"
        />
      </div>
    </figure>
  );
}
