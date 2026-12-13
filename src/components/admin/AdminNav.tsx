'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx, focusRing } from '@/components/ui';

export type AdminNavItem = {
  href: string;
  id: 'overview' | 'events' | 'taxonomy' | 'leads';
  label: string;
  /** Phone tab label, when the full one would wrap. */
  short?: string;
};

const ICONS: Record<AdminNavItem['id'], string> = {
  overview: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  events: 'M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
  taxonomy: 'M3 12V4h8l9 9-8 8zM7.5 7.5h.01',
  leads:
    'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM21 19v-1a4 4 0 0 0-3-3.87M15 4.13a3 3 0 0 1 0 5.74',
};

const active = (pathname: string, href: string) =>
  href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`);

/** Admin sidebar links: icon + label; the current section is Lavender Wash with purple text. On phones, a 4-up tab grid. */
export function AdminNav({ items, label }: { items: AdminNavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="grid grid-cols-4 gap-1 px-3 pb-3 md:flex md:flex-col md:pb-0">
      {items.map((n) => {
        const on = active(pathname, n.href);
        return (
          <Link
            key={n.id}
            href={n.href}
            data-testid={`admin-nav-${n.id}`}
            aria-current={on ? 'page' : undefined}
            className={cx(
              'flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-xs leading-tight whitespace-nowrap transition-colors duration-150',
              'md:flex-row md:gap-2.5 md:px-3 md:text-start md:text-[15px]',
              focusRing,
              on ? 'bg-brand-soft font-semibold text-brand' : 'text-muted hover:bg-surface hover:text-ink',
            )}
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-[18px] shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={ICONS[n.id]} />
            </svg>
            {n.short ? (
              <>
                <span className="md:hidden">{n.short}</span>
                <span className="hidden md:inline">{n.label}</span>
              </>
            ) : (
              n.label
            )}
          </Link>
        );
      })}
    </nav>
  );
}
