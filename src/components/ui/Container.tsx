import type { HTMLAttributes } from 'react';
import { cx } from './cx';

/** Page width: max-w-6xl, or max-w-7xl for the studio. */
export function Container({
  size = 'default',
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { size?: 'default' | 'wide' }) {
  return (
    <div
      className={cx('mx-auto w-full px-4 sm:px-6', size === 'wide' ? 'max-w-7xl' : 'max-w-6xl', className)}
      {...rest}
    />
  );
}
