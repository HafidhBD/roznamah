import type { HTMLAttributes } from 'react';
import { cx } from './cx';

/** Flat surface: 1px line, 12px radius. `raised` adds the layered shadow for surfaces that float. */
export function Card({ raised = false, className, ...rest }: HTMLAttributes<HTMLDivElement> & { raised?: boolean }) {
  return (
    <div
      className={cx(
        'bg-surface',
        raised ? 'rounded-2xl border border-line shadow-raised' : 'rounded-[var(--r-card,0.75rem)] border border-line',
        className,
      )}
      {...rest}
    />
  );
}
