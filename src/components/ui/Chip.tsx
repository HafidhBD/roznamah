import { cx, focusRing } from './cx';

type Props = { label: string; selected: boolean; onToggle: () => void; testId: string };

/** Multi-select pill. */
export function Chip({ label, selected, onToggle, testId }: Props) {
  return (
    <button
      type="button"
      data-testid={testId}
      aria-pressed={selected}
      onClick={onToggle}
      className={cx(
        'min-h-9 cursor-pointer select-none rounded-chip border px-3.5 text-sm transition-colors duration-150',
        focusRing,
        selected
          ? 'border-brand bg-brand-soft font-semibold text-brand'
          : 'border-line bg-surface text-ink hover:border-line-strong hover:bg-bg-subtle',
      )}
    >
      {selected && (
        <svg viewBox="0 0 16 16" aria-hidden className="me-1.5 inline size-3.5 align-[-2px]">
          <path
            d="m3.5 8.5 3 3 6-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {label}
    </button>
  );
}
