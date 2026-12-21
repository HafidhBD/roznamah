import { cx, focusRing } from './cx';

type Props = { label: string; selected: boolean; onToggle: () => void; testId: string };

/** Multi-select capsule: lavender with a purple edge and a drawn check when picked. */
export function Chip({ label, selected, onToggle, testId }: Props) {
  return (
    <button
      type="button"
      data-testid={testId}
      aria-pressed={selected}
      onClick={onToggle}
      className={cx(
        'inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[15px] select-none',
        'transition-[background-color,border-color,color] duration-200 ease-[var(--ease-out-soft)]',
        focusRing,
        selected
          ? 'border-brand bg-lav font-semibold text-brand'
          : 'border-line bg-surface text-ink hover:border-[#cdb9de] hover:bg-lav/60',
      )}
    >
      <span
        aria-hidden
        className={cx(
          'flex size-4 shrink-0 items-center justify-center rounded-full transition-colors duration-200',
          selected ? 'bg-brand text-white' : 'border border-line-strong',
        )}
      >
        {selected && (
          <svg viewBox="0 0 16 16" className="size-3">
            <path
              d="m4 8.4 2.6 2.6L12 5.6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      {label}
    </button>
  );
}
