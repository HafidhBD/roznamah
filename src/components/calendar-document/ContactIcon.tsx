import type { ReactNode } from 'react';

export type ContactKind = 'x' | 'instagram' | 'website';

const ICONS: Record<ContactKind, ReactNode> = {
  x: <path d="M7.6 7.4h2.1l6.7 9.2h-2.1zM16 7.4l-7.7 9.2" />,
  instagram: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="3" />
      <circle cx="12" cy="12" r="2.4" />
      <circle cx="14.8" cy="9.2" r="0.3" />
    </>
  ),
  website: (
    <>
      <circle cx="12" cy="12" r="5.2" />
      <path d="M6.8 12h10.4M12 6.8c1.5 1.5 2.2 3.2 2.2 5.2s-.7 3.7-2.2 5.2c-1.5-1.5-2.2-3.2-2.2-5.2s.7-3.7 2.2-5.2z" />
    </>
  ),
};

/** The ringed line icon in front of an account or a site address. */
export function ContactIcon({ kind }: { kind: ContactKind }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="rz-contact-icon">
      <circle cx="12" cy="12" r="11" />
      {ICONS[kind]}
    </svg>
  );
}
