'use client';

import { useEffect, useRef } from 'react';
import { cx, focusRing } from '@/components/ui';
import { ColorBar } from '@/components/site/press';

type Props = {
  title: string;
  /** A short line under the title. */
  subtitle?: string;
  closeLabel: string;
  onClose: () => void;
  testId: string;
  /** A short spec line for a docket strip above the title (the download dialog). */
  docket?: React.ReactNode;
  children: React.ReactNode;
};

/** Bottom sheet on phones, centered card from `sm` up. Escape and the backdrop close it. */
export function Modal({ title, subtitle, closeLabel, onClose, testId, docket, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onCloseRef.current();
      if (e.key !== 'Tab' || !ref.current) return;
      const f = [
        ...ref.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      ];
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === ref.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div aria-hidden className="absolute inset-0 bg-[#1a1523]/45" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        data-testid={testId}
        className="rz-lay relative flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-lg bg-white shadow-paper outline-none sm:max-w-lg sm:rounded-[3px]"
      >
        {docket && (
          <div className="flex items-center justify-between gap-3 border-b border-line bg-bg-subtle px-5 py-2">
            <ColorBar />
            <span className="tabular text-[12px] text-muted">{docket}</span>
          </div>
        )}
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-lg leading-snug font-bold text-ink">{title}</h2>
            {subtitle && (
              <p data-testid="dialog-subtitle" className="text-[15px] font-medium text-brand">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            data-testid="modal-close"
            className={cx(
              '-me-1.5 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-bg-subtle hover:text-ink',
              focusRing,
            )}
          >
            <svg viewBox="0 0 16 16" aria-hidden className="size-4">
              <path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="overflow-y-auto px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4">{children}</div>
      </div>
    </div>
  );
}
