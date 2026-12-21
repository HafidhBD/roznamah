import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/components/ui';

/**
 * The press-proof vocabulary of the public site: white sheets on the light table, crop marks just
 * outside their corners, a slug line of real spec facts, and a colour bar in the Waves inks.
 * Marks are kept to those three places; nothing else on the site wears them.
 */

/** The four inks of the colour bar, each with a solid patch and a 40% tint patch. */
const INKS = ['#662d91', '#3399d6', '#1a1523', '#cdb8e0'] as const;

/** Thin L-marks set just outside each corner of the nearest positioned parent (4px on phones, 6px up). */
export function CropMarks({ className, tone = 'ink' }: { className?: string; tone?: 'ink' | 'muted' }) {
  const corners: { pos: string; rot: number }[] = [
    { pos: '-top-[14px] -left-[14px] sm:-top-[22px] sm:-left-[22px]', rot: 0 },
    {
      pos: '-top-[14px] -right-[14px] sm:-top-[22px] sm:-right-[22px]',
      rot: 90,
    },
    {
      pos: '-bottom-[14px] -right-[14px] sm:-bottom-[22px] sm:-right-[22px]',
      rot: 180,
    },
    {
      pos: '-bottom-[14px] -left-[14px] sm:-bottom-[22px] sm:-left-[22px]',
      rot: 270,
    },
  ];
  return (
    <span aria-hidden className={cx('pointer-events-none', className)}>
      {corners.map((c) => (
        <svg
          key={c.rot}
          viewBox="0 0 22 22"
          className={cx(
            'rz-ink absolute size-[14px] overflow-visible sm:size-[22px]',
            c.pos,
            tone === 'ink' ? 'text-ink/70' : 'text-ink/35',
          )}
          style={
            {
              transform: `rotate(${c.rot}deg)`,
              ['--rz-ink-len' as string]: 16,
            } as CSSProperties
          }
        >
          {/* horizontal mark on the sheet's top edge line, vertical mark on its side edge line */}
          <line
            x1="0"
            y1="22"
            x2="16"
            y2="22"
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="22"
            y1="0"
            x2="22"
            y2="16"
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      ))}
    </span>
  );
}

/** A registration target: a circle with a cross through it. */
export function RegMark({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={cx('rz-ink', className)}
      style={{ ['--rz-ink-len' as string]: 40, ...style } as CSSProperties}
    >
      <circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <line x1="12" y1="1" x2="12" y2="23" stroke="currentColor" strokeWidth="1.2" />
      <line x1="1" y1="12" x2="23" y2="12" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/** The colour bar: solid and tint patches of the four Waves inks, closed by a registration target. */
export function ColorBar({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cx('inline-flex items-center gap-2', className)}>
      <span className="inline-flex">
        {INKS.map((ink) => (
          <span key={ink} className="inline-flex">
            <span className="block size-2.5" style={{ background: ink }} />
            <span className="block size-2.5" style={{ background: ink, opacity: 0.4 }} />
          </span>
        ))}
      </span>
      <RegMark className="size-3.5 text-ink/70" />
    </span>
  );
}

/** A slug line: small tabular facts set outside the sheet's trim. */
export function Slug({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cx(
        'tabular flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-5 tracking-[0.01em] text-muted',
        className,
      )}
    >
      {children}
    </p>
  );
}

/** A white sheet on the table: 3px corners, the Paper shadow, crop marks outside its corners. */
export function Sheet({
  marks = true,
  lay = false,
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { marks?: boolean; lay?: boolean }) {
  return (
    <div className={cx('relative rounded-[3px] bg-white shadow-paper', lay && 'rz-lay', className)} {...rest}>
      {marks && <CropMarks />}
      {children}
    </div>
  );
}
