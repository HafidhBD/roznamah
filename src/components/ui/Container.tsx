import type { HTMLAttributes } from 'react';
import { cx } from './cx';

/** Page width: one 80rem column for every public page, so the planner's twelve months have room. */
export function Container({
  size = 'default',
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { size?: 'default' | 'wide' }) {
  return (
    <div
      className={cx('mx-auto w-full px-4 sm:px-6', size === 'wide' ? 'max-w-7xl' : 'max-w-7xl', className)}
      {...rest}
    />
  );
}
