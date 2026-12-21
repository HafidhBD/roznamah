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

/** Single-choice panel (sector, font, template): 16px radius, lavender plane and purple edge when chosen. */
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
        'relative flex min-h-14 w-full cursor-pointer flex-col items-start gap-1 rounded-2xl border px-4 py-3 text-start',
        'transition-[border-color,background-color,box-shadow] duration-200 ease-[var(--ease-out-soft)]',
        focusRing,
        selected
          ? 'border-brand bg-lav shadow-[inset_0_0_0_1px_var(--brand)]'
          : 'border-line bg-surface hover:border-[#cdb9de] hover:bg-lav/50',
        className,
      )}
    >
      {children}
      <span className={cx('text-[15px] font-semibold', selected ? 'text-brand' : 'text-ink')}>{title}</span>
      {description && <span className="text-sm leading-relaxed text-muted">{description}</span>}
    </button>
  );
}
