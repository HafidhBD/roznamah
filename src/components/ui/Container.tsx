import type { HTMLAttributes } from 'react';
import { cx } from './cx';

/** Page width: max-w-6xl; `wide` max-w-7xl; `narrow` a 760px reading column (privacy, download status). */
export function Container({
  size = 'default',
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { size?: 'default' | 'wide' | 'narrow' }) {
  return (
    <div
      className={cx(
        'mx-auto w-full px-4 sm:px-6',
        size === 'wide' ? 'max-w-7xl' : size === 'narrow' ? 'max-w-[760px]' : 'max-w-6xl',
        className,
      )}
      {...rest}
    />
  );
}
