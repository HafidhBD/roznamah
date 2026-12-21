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
function Sheet({ snapshot, page }: { snapshot: CalendarSnapshot; page: number }) {
  return (
    <div
      className="crop shrink-0 bg-white shadow-[0_1px_0_rgb(29_20_40/0.06),0_14px_30px_-18px_rgb(29_20_40/0.45)]"
      style={{ width: `calc(${PAGE_PX}px * var(--s))`, height: `calc(${PAGE_PX * PAGE_RATIO}px * var(--s))` }}
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 origin-top-left" style={{ width: PAGE_PX, transform: 'scale(var(--s))' }}>
          <CalendarDocument data={snapshot} format={DEFAULT_FORMAT} mode="preview" pages={[page]} />
        </div>
      </div>
    </div>
  );
}

/** A printer's dimension line under a sheet: end ticks, a hairline, the measurement in the middle. */
function Dimension({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-[11px] text-muted tabular" style={{ width: `calc(${PAGE_PX}px * var(--s))` }}>
      <span className="h-2.5 w-px bg-mark" />
      <span className="h-px flex-1 bg-mark" />
      <bdi>{label}</bdi>
      <span className="h-px flex-1 bg-mark" />
      <span className="h-2.5 w-px bg-mark" />
    </div>
  );
}

/**
 * The home hero's proof: the visitor's own cover and a month page, drawn by the same component that
 * prints, laid flat side by side on the mat like sheets on a proofing table. The month shown is the
 * first one holding an occasion, so it is never an empty grid.
 */
export function HeroPreview({ snapshot, lang }: { snapshot: CalendarSnapshot; lang: Lang }) {
  const firstBusy = snapshot.months.findIndex((m) => Object.keys(m.events).length > 0);
  const monthPage = (firstBusy < 0 ? 0 : firstBusy) + 1;
  return (
    <figure data-testid="hero-preview" className="m-0 flex justify-center lg:justify-end">
      <figcaption className="sr-only">{t(lang, 'plan.hero.previewCaption')}</figcaption>
      <div
        aria-hidden
        className="flex select-none gap-7 px-3 pt-3 [--s:0.17] min-[385px]:[--s:0.19] sm:gap-10 sm:[--s:0.3] lg:[--s:0.32] xl:[--s:0.35]"
      >
        <div className="rz-lay flex flex-col gap-5">
          <Sheet snapshot={snapshot} page={0} />
          <div className="flex flex-col gap-1.5">
            <Dimension label={t(lang, 'proof.dim.a4')} />
            <span className="text-xs font-medium text-ink">{t(lang, 'proof.sheet.cover')}</span>
          </div>
        </div>
        <div className="rz-lay flex flex-col gap-5 [animation-delay:140ms] lg:mt-12">
          <Sheet snapshot={snapshot} page={monthPage} />
          <div className="flex flex-col gap-1.5">
            <Dimension label={t(lang, 'proof.dim.a4')} />
            <span className="text-xs font-medium text-ink">{t(lang, 'proof.sheet.month')}</span>
          </div>
        </div>
      </div>
    </figure>
  );
}
