'use client';

import type { KeyboardEvent } from 'react';
import { cx, focusRing } from './cx';

type Option<T extends string> = { value: T; label: string; testId?: string };
type Props<T extends string> = {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  className?: string;
};

/** Radio group drawn as a segmented control; arrow keys move the selection. */
export function SegmentedControl<T extends string>({ label, value, options, onChange, className }: Props<T>) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const forward = e.key === 'ArrowDown' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
    const i = options.findIndex((o) => o.value === value);
    const next = options[(i + (forward ? 1 : -1) + options.length) % options.length];
    onChange(next.value);
    (e.currentTarget.querySelector(`[data-value="${next.value}"]`) as HTMLElement | null)?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKey}
      className={cx('inline-grid auto-cols-fr grid-flow-col gap-1 rounded-full bg-lav p-1', className)}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            data-value={o.value}
            data-testid={o.testId}
            onClick={() => onChange(o.value)}
            className={cx(
              'min-h-9 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-[background-color,color,box-shadow] duration-200',
              focusRing,
              on ? 'bg-surface font-semibold text-brand shadow-[0_1px_3px_rgb(58_22_86/0.16)]' : 'text-muted hover:text-ink',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
