'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx, focusRing } from '@/components/ui';
import { isActive, type NavItem } from './nav';

const ICON: Record<NavItem['id'], React.ReactNode> = {
  home: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />,
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  studio: (
    <>
      <path d="M12 4a8 8 0 1 0 0 16c1.1 0 1.6-.8 1.6-1.6 0-1.3-1.1-1.6-1.1-2.7 0-.9.7-1.6 1.6-1.6H16a4 4 0 0 0 4-4C20 6.9 16.4 4 12 4z" />
      <circle cx="8" cy="11" r="1" />
      <circle cx="11" cy="7.8" r="1" />
      <circle cx="15" cy="8.3" r="1" />
    </>
  ),
};

/** Bottom bar on small screens: a stroke icon above each label; the current page is purple under a square bar. */
export function MobileNav({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {items.map((n) => {
        const on = isActive(pathname, n.href);
        return (
          <Link
            key={n.id}
            href={n.href}
            data-testid={`bottom-nav-${n.id}`}
            aria-current={on ? 'page' : undefined}
            className={cx(
              'relative flex flex-col items-center gap-1 py-2 font-label text-xs font-medium transition-colors duration-150',
              focusRing,
              '-outline-offset-2',
              on
                ? 'font-semibold text-brand before:absolute before:inset-x-6 before:-top-px before:h-[3px] before:bg-brand'
                : 'text-muted hover:text-ink',
            )}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={on ? 1.9 : 1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {ICON[n.id]}
            </svg>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
