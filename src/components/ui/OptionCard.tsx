import type { ReactNode } from 'react';
import { cx, focusRing } from './cx';

type Props = {
  title: string;
  description?: string;
  selected: boolean;
  onSelect: () => void;
  testId: string;
  children?: ReactNode;
  className?: string;
  /** `radio`: one option of a surrounding `role="radiogroup"` (aria-checked instead of aria-pressed). */
  role?: 'radio';
};

/** Single-choice card (sector, font, template): a ruled box; chosen, a 2px purple frame on a lavender wash. */
export function OptionCard({ title, description, selected, onSelect, testId, children, className, role }: Props) {
  return (
    <button
      type="button"
      data-testid={testId}
      role={role}
      aria-pressed={role ? undefined : selected}
      aria-checked={role ? selected : undefined}
      onClick={onSelect}
      className={cx(
        'flex min-h-14 w-full cursor-pointer flex-col items-start gap-1 rounded-card border px-4 py-3 text-start transition-[border-color,background-color,box-shadow] duration-150',
        focusRing,
        selected
          ? 'border-brand bg-brand-wash shadow-[inset_0_0_0_1px_var(--brand)]'
          : 'border-line-strong bg-surface hover:border-brand',
        className,
      )}
    >
      {children}
      <span className={cx('font-label text-[15px] font-semibold', selected ? 'text-brand' : 'text-ink')}>{title}</span>
      {description && <span className="text-sm leading-relaxed text-muted">{description}</span>}
    </button>
  );
}
