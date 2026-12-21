import { cx, focusRing } from './cx';

type Props = { label: string; selected: boolean; onToggle: () => void; testId: string };

/** Multi-select chip: a square-cornered label with a full rule; chosen, it turns solid purple. */
export function Chip({ label, selected, onToggle, testId }: Props) {
  return (
    <button
      type="button"
      data-testid={testId}
      aria-pressed={selected}
      onClick={onToggle}
      className={cx(
        'inline-flex min-h-10 cursor-pointer items-center select-none rounded-tag border px-3.5 font-label text-sm font-medium transition-colors duration-150',
        focusRing,
        selected
          ? 'border-brand bg-brand text-white'
          : 'border-line-strong bg-surface text-ink hover:border-brand hover:text-brand',
      )}
    >
      {selected && (
        <svg viewBox="0 0 16 16" aria-hidden className="me-1.5 size-3.5 shrink-0">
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
