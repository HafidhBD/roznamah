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
  /** `night`: a deep purple header, for the gift moment of the download. */
  tone?: 'plain' | 'night';
  children: React.ReactNode;
};

/** Bottom sheet on phones, centered card from `sm` up. Escape and the backdrop close it. */
export function Modal({ title, subtitle, closeLabel, onClose, testId, tone = 'plain', children }: Props) {
  const night = tone === 'night';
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
      <div aria-hidden className="absolute inset-0 bg-night/55 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        data-testid={testId}
        className="relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-panel bg-surface shadow-[0_40px_80px_-24px_rgb(42_18_64/0.55)] outline-none sm:max-w-lg sm:rounded-panel"
      >
        <header
          className={cx(
            'flex items-start justify-between gap-3 px-5 py-5 sm:px-7',
            night ? 'bg-night bg-[radial-gradient(80%_120%_at_100%_0%,rgb(102_45_145/0.8),transparent_70%)] text-white' : 'border-b border-line',
          )}
        >
          <div className="flex flex-col gap-1">
            <h2 className={cx('font-display text-lg leading-snug font-bold sm:text-xl', night ? 'text-white' : 'text-ink')}>
              {title}
            </h2>
            {subtitle && (
              <p data-testid="dialog-subtitle" className={cx('text-[15px] font-medium', night ? 'text-moon' : 'text-brand')}>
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
              '-me-1.5 flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-150',
              focusRing,
              night ? 'text-white/70 hover:bg-white/10 hover:text-white focus-visible:outline-moon' : 'text-muted hover:bg-bg-subtle hover:text-ink',
            )}
          >
            <svg viewBox="0 0 16 16" aria-hidden className="size-4">
              <path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="overflow-y-auto px-5 py-5 sm:px-7">{children}</div>
      </div>
    </div>
  );
}
