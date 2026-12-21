import type { ReactNode } from 'react';
import { cx } from './cx';

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
const TONE: Record<BadgeTone, string> = {
  neutral: 'bg-bg-subtle text-muted ring-1 ring-line',
  brand: 'bg-brand-soft text-brand',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
};

export function Badge({
  tone = 'neutral',
  children,
  className,
  testId,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
  testId?: string;
}) {
  return (
    <span
      data-testid={testId}
      className={cx('inline-flex items-center rounded-[var(--r-control,0.375rem)] px-2 py-0.5 text-[length:var(--badge-fs,0.75rem)] font-semibold', TONE[tone], className)}
    >
      {children}
    </span>
  );
}
