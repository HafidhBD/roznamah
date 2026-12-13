import type { ReactNode } from 'react';

/** Admin page title row: Readex title, optional muted line, actions at the end. */
export function PageHeader({ title, hint, actions }: { title: ReactNode; hint?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="font-display text-[28px] leading-tight font-bold break-words text-ink">{title}</h1>
        {hint && <p className="text-[15px] text-muted">{hint}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Shared table look for admin lists. */
export const table = {
  wrap: 'relative overflow-x-auto rounded-xl border border-line bg-surface',
  table: 'w-full min-w-[720px] text-start text-sm',
  head: 'border-b border-line bg-bg-subtle text-[13px] text-muted',
  th: 'px-4 py-2.5 text-start font-medium whitespace-nowrap',
  body: 'divide-y divide-line',
  row: 'transition-colors duration-150 hover:bg-bg-subtle',
  td: 'px-4 py-3 align-middle',
};
