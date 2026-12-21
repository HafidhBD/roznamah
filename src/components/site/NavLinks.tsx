'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx, focusRing } from '@/components/ui';
import { isActive, type NavItem } from './nav';

/** Desktop links: one lavender capsule; the current page is the white segment with purple text. */
export function NavLinks({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="hidden items-center gap-0.5 rounded-full bg-lav p-1 md:flex">
      {items.map((n) => {
        const on = isActive(pathname, n.href);
        return (
          <Link
            key={n.id}
            href={n.href}
            data-testid={`nav-${n.id}`}
            aria-current={on ? 'page' : undefined}
            className={cx(
              'flex min-h-8 items-center rounded-full px-4 text-[15px] transition-[background-color,color,box-shadow] duration-200',
              focusRing,
              on
                ? 'bg-surface font-semibold text-brand shadow-[0_1px_3px_rgb(58_22_86/0.16)]'
                : 'text-muted hover:text-ink',
            )}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
