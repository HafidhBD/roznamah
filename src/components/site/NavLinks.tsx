'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx, focusRing } from '@/components/ui';
import { isActive, type NavItem } from './nav';

/** Desktop links in the header; the current page is purple with a square 3px bar on the header's rule. */
export function NavLinks({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="hidden h-full items-stretch gap-1 md:flex">
      {items.map((n) => {
        const on = isActive(pathname, n.href);
        return (
          <Link
            key={n.id}
            href={n.href}
            data-testid={`nav-${n.id}`}
            aria-current={on ? 'page' : undefined}
            className={cx(
              'relative flex items-center px-3 font-label text-[15px] font-medium transition-colors duration-150',
              focusRing,
              '-outline-offset-2',
              on
                ? 'font-semibold text-brand after:absolute after:inset-x-3 after:-bottom-px after:h-[3px] after:bg-brand'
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
