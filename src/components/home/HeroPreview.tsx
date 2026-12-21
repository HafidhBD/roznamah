import { CalendarDocument } from '@/components/calendar-document/CalendarDocument';
import { DEFAULT_FORMAT, monthYear } from '@/components/calendar-document/doc';
import { cx } from '@/components/ui';
import { t, type Lang } from '@/i18n';
import type { CalendarSnapshot } from '@/lib/snapshot-core';

/** A4 page width in CSS px (210mm at 96dpi): the scale is the frame width over this. */
const PAGE_PX = 793.7;
const PAGE_RATIO = 297 / 210;

/**
 * One printed page, scaled with a fixed transform into a frame `--s` times its real size. The
 * transform box is anchored top-left and sized exactly, so it is the same in RTL and LTR.
 */
function Page({
  snapshot,
  page,
  folio,
  className,
  delay = 0,
}: {
  snapshot: CalendarSnapshot;
  page: number;
  folio: string;
  className?: string;
  delay?: number;
}) {
  return (
    <div className={cx('flex flex-col items-center gap-2.5', className)}>
      <div
        className="rz-lay relative overflow-hidden rounded-[2px] bg-white shadow-paper ring-1 ring-black/5"
        style={{
          width: `calc(${PAGE_PX}px * var(--s))`,
          height: `calc(${PAGE_PX * PAGE_RATIO}px * var(--s))`,
          animationDelay: `${delay}ms`,
        }}
      >
        <div className="absolute top-0 left-0 origin-top-left" style={{ width: PAGE_PX, transform: 'scale(var(--s))' }}>
          <CalendarDocument data={snapshot} format={DEFAULT_FORMAT} mode="preview" pages={[page]} />
        </div>
      </div>
      <span className="tabular text-[12px] text-muted">{folio}</span>
    </div>
  );
}

/**
 * The home hero's imposition: the visitor's own cover and a month page, drawn by the same component
 * that prints, laid side by side on the press sheet with the fold between them. The month shown is
 * the first one holding an occasion, so it is never an empty grid. Phones impose the month alone.
 */
export function HeroPreview({ snapshot, lang }: { snapshot: CalendarSnapshot; lang: Lang }) {
  const firstBusy = snapshot.months.findIndex((m) => Object.keys(m.events).length > 0);
  const monthIndex = firstBusy < 0 ? 0 : firstBusy;
  const month = snapshot.months[monthIndex];
  return (
    <figure data-testid="hero-preview" className="m-0 flex justify-center">
      <figcaption className="sr-only">{t(lang, 'plan.hero.previewCaption')}</figcaption>
      <div aria-hidden className="flex items-start justify-center select-none [--s:0.24] sm:[--s:0.3] lg:[--s:0.38]">
        <Page snapshot={snapshot} page={0} folio={t(lang, 'studio.preview.cover')} className="max-sm:hidden" />
        {/* the fold between the two imposed pages */}
        <span className="mx-5 w-0 self-stretch border-s border-dashed border-line-strong max-sm:hidden lg:mx-12" />
        <Page snapshot={snapshot} page={monthIndex + 1} folio={monthYear(lang, month.year, month.month0)} delay={90} />
      </div>
    </figure>
  );
}
