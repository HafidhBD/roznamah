import type { ReactNode } from 'react';

export type ContactKind = 'x' | 'instagram' | 'tiktok' | 'linkedin' | 'website';

const ICONS: Record<ContactKind, ReactNode> = {
  website: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  x: <path d="M4 4l16 16M20 4L4 20" />,
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" />
    </>
  ),
  tiktok: <path d="M13.6 3.5v11.6a3.9 3.9 0 1 1-3.9-3.9M13.6 3.5c.3 3 2.2 4.9 5.2 5.1" />,
  linkedin: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
      <path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.4-2.6s2.1 1 2.1 2.6V16" />
    </>
  ),
};

/** The line icon in front of an account or a site address. */
export function ContactIcon({ kind, className }: { kind: ContactKind; className: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`rz-contact-icon ${className}`}>
      {ICONS[kind]}
    </svg>
  );
}
