import type { ButtonHTMLAttributes } from 'react';
import { cx, focusRing } from './cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md';

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white shadow-[0_1px_2px_rgb(26_21_35/0.12)] hover:bg-brand-strong',
  secondary:
    'border border-line-strong bg-surface text-ink hover:border-brand hover:bg-[var(--lav,var(--surface))] hover:text-brand',
  ghost: 'text-brand hover:bg-brand-soft',
};
const SIZE: Record<ButtonSize, string> = {
  sm: 'min-h-9 rounded-[var(--r-control,0.5rem)] px-3.5 text-sm',
  md: 'min-h-11 rounded-[var(--r-control,0.5rem)] px-5 text-[15px]',
};

/** Classes for a button-looking element (e.g. a next/link `<Link>`). */
export const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md') =>
  cx(
    'inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors duration-150',
    'disabled:cursor-not-allowed disabled:opacity-55',
    focusRing,
    VARIANT[variant],
    SIZE[size],
  );

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  disabled,
  type,
  children,
  ...rest
}: Props) {
  return (
    <button
      type={type ?? 'button'}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cx(buttonClass(variant, size), className)}
      {...rest}
    >
      {loading && (
        <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-e-transparent" />
      )}
      {children}
    </button>
  );
}
