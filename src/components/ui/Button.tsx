import type { ButtonHTMLAttributes } from 'react';
import { cx, focusRing } from './cx';

/**
 * `primary` / `secondary` / `ghost` sit on white. `inverse` and `outline-inverse` (white rule, white text) sit on a
 * dark band. On the public site `btn-fill` (globals.css) gives `primary` and `inverse` the one filled look.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'outline-inverse';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'btn-fill bg-brand text-white shadow-ctl hover:bg-brand-strong',
  secondary: 'border border-line-strong bg-surface text-ink hover:border-brand hover:text-brand',
  ghost: 'text-brand hover:bg-brand-soft',
  inverse: 'btn-fill bg-white text-brand hover:bg-brand-wash',
  'outline-inverse': 'border border-white/45 text-white hover:border-white hover:bg-white/10',
};
const SIZE: Record<ButtonSize, string> = {
  sm: 'min-h-9 rounded-ctl px-3.5 text-sm',
  md: 'min-h-11 rounded-ctl px-5 text-[15px]',
  lg: 'min-h-13 rounded-ctl px-7 text-base',
};

/** Classes for a button-looking element (e.g. a next/link `<Link>`). */
export const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md') =>
  cx(
    'inline-flex items-center justify-center gap-2 font-label font-semibold whitespace-nowrap transition-colors duration-150',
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
