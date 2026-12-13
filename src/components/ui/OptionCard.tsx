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
};

/** Single-choice card (sector, font, template). */
export function OptionCard({ title, description, selected, onSelect, testId, children, className }: Props) {
  return (
    <button
      type="button"
      data-testid={testId}
      aria-pressed={selected}
      onClick={onSelect}
      className={cx(
        'flex min-h-14 w-full cursor-pointer flex-col items-start gap-1 rounded-xl border px-4 py-3 text-start transition-[border-color,background-color,box-shadow] duration-150',
        focusRing,
        selected
          ? 'border-brand bg-brand-soft shadow-[inset_0_0_0_1px_var(--brand)]'
          : 'border-line bg-surface hover:border-line-strong hover:bg-bg-subtle',
        className,
      )}
    >
      {children}
      <span className={cx('text-[15px] font-semibold', selected ? 'text-brand' : 'text-ink')}>{title}</span>
      {description && <span className="text-sm leading-relaxed text-muted">{description}</span>}
    </button>
  );
}
