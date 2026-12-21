import type { ReactNode } from 'react';
import { cx, focusRing } from './cx';

const TONE = {
  danger: 'border-[#f4c7c2] bg-danger-soft text-danger',
  warning: 'border-[#f1dfb2] bg-warning-soft text-warning',
  info: 'border-line bg-bg-subtle text-ink',
} as const;

type Props = {
  tone?: keyof typeof TONE;
  children: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  testId?: string;
  className?: string;
};

export function Alert({ tone = 'danger', children, onDismiss, dismissLabel = '×', testId, className }: Props) {
  return (
    <div
      role="alert"
      data-testid={testId}
      className={cx('flex items-start gap-3 rounded-[var(--r-alert,0.5rem)] border px-4 py-3 text-sm', TONE[tone], className)}
    >
      <div className="min-w-0 flex-1 leading-relaxed">{children}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className={cx('-m-1 rounded-[var(--r-control,0.375rem)] p-1 opacity-70 hover:opacity-100', focusRing)}
        >
          <svg viewBox="0 0 16 16" aria-hidden className="size-4">
            <path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
