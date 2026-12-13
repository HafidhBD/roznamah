import type { ReactNode } from 'react';
import { cx, focusRing } from './cx';

/** Shared look for <input>, <select> and <textarea>. */
export const inputClass = cx(
  'min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink transition-colors duration-150',
  'placeholder:text-muted hover:border-[#c6bdd3] focus:border-brand',
  'aria-[invalid=true]:border-danger',
  focusRing,
);

type Props = {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Label + control + hint + error. The error paragraph's id is `${id}-error`. */
export function Field({ id, label, hint, error, children, className }: Props) {
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[13px] leading-relaxed text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
