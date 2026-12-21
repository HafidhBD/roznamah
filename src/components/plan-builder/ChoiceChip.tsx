'use client';

import { Chip, cx, focusRing } from '@/components/ui';

type Props = {
  id: string;
  label: string;
  selected: boolean;
  onToggle: () => void;
  /** `card` is the larger single-choice style used for the sector. */
  variant?: 'chip' | 'card';
  testId: string;
};

export function ChoiceChip({ label, selected, onToggle, variant = 'chip', testId }: Props) {
  if (variant === 'chip') return <Chip label={label} selected={selected} onToggle={onToggle} testId={testId} />;
  // Sector: a single choice, drawn with a radio mark so it reads as "one of these".
  return (
    <button
      type="button"
      data-testid={testId}
      aria-pressed={selected}
      onClick={onToggle}
      className={cx(
        'flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-card border px-4 py-3 text-start text-[15px] transition-[border-color,background-color,box-shadow] duration-150',
        focusRing,
        selected
          ? 'border-ink bg-surface font-semibold text-ink shadow-[inset_0_0_0_1px_var(--ink)]'
          : 'border-line bg-surface text-ink hover:border-line-strong hover:bg-bg-subtle',
      )}
    >
      <span
        aria-hidden
        className={cx(
          'flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px]',
          selected ? 'border-brand' : 'border-line-strong',
        )}
      >
        {selected && <span className="size-2 rounded-full bg-brand" />}
      </span>
      {label}
    </button>
  );
}
