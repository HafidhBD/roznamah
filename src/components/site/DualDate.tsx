import { cx } from '@/components/ui';

/**
 * The planner's date notation: the Gregorian day as the numeral, the Umm al-Qura day beneath it in
 * smaller muted tabular figures.
 */
export function DualDate({
  day,
  hijriDay,
  size = 'md',
  className,
}: {
  day: number;
  hijriDay: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <span
      className={cx(
        'tabular flex shrink-0 flex-col items-center leading-none',
        size === 'lg' ? 'w-11 gap-1' : size === 'md' ? 'w-7 gap-0.5' : 'w-5 gap-0.5',
        className,
      )}
    >
      <span
        className={cx(
          'font-display font-semibold text-ink',
          size === 'lg' ? 'text-[26px]' : size === 'md' ? 'text-[17px]' : 'text-[13px]',
        )}
      >
        {day}
      </span>
      <span className={cx('text-muted', size === 'lg' ? 'text-[13px]' : 'text-[12px]')}>{hijriDay}</span>
    </span>
  );
}

/** An occasion's mark: a dot in its own colour; an estimated (unannounced Hijri) date is a hollow ring. */
export function KindDot({ color, estimated, className }: { color: string; estimated?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx('inline-block size-2 shrink-0 rounded-full', className)}
      style={{
        background: estimated ? 'transparent' : color,
        boxShadow: `inset 0 0 0 1.6px ${color}`,
      }}
    />
  );
}
