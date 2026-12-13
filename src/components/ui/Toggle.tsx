import { cx } from './cx';

type Props = { label: string; checked: boolean; onChange: (checked: boolean) => void; testId?: string };

/** Switch built on a real checkbox. */
export function Toggle({ label, checked, onChange, testId }: Props) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3 text-sm text-ink">
      <span>{label}</span>
      <span className="relative inline-flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          data-testid={testId}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0"
        />
        <span
          className={cx(
            'h-6 w-10 rounded-full bg-[#d8d1e2] transition-colors duration-150 peer-checked:bg-brand',
            'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand',
          )}
        />
        <span className="absolute top-0.5 size-5 rounded-full bg-white shadow-[0_1px_2px_rgb(26_21_35/0.25)] transition-[inset-inline-start] duration-150 [inset-inline-start:2px] peer-checked:[inset-inline-start:18px]" />
      </span>
    </label>
  );
}
