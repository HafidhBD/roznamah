'use client';

import { useEffect, useRef } from 'react';
import { cx, focusRing } from '@/components/ui';

type Props = {
  title: string;
  /** A short line under the title. */
  subtitle?: string;
  closeLabel: string;
  onClose: () => void;
  testId: string;
  children: React.ReactNode;
};

/** A purple title band over a white body: bottom sheet on phones, centered from `sm` up. Escape and the backdrop close it. */
export function Modal({ title, subtitle, closeLabel, onClose, testId, children }: Props) {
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
      <div aria-hidden className="absolute inset-0 bg-ink/55" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        data-testid={testId}
        className="relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-panel bg-surface shadow-paper outline-none sm:max-w-lg sm:rounded-panel"
      >
        <header className="rz-band flex shrink-0 items-start justify-between gap-3 px-5 pt-5 pb-5 sm:px-6">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-xl leading-snug font-extrabold text-white sm:text-2xl">{title}</h2>
            {subtitle && (
              <p data-testid="dialog-subtitle" className="font-label text-[15px] font-medium text-on-brand-muted">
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
              '-me-1.5 flex size-10 shrink-0 items-center justify-center rounded-ctl text-white transition-colors duration-150 hover:bg-white/15',
              focusRing,
            )}
          >
            <svg viewBox="0 0 16 16" aria-hidden className="size-4">
              <path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
}
