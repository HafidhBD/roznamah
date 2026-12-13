'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx, focusRing } from '@/components/ui';
import { isActive, type NavItem } from './nav';

/** Desktop links in the header; the current page gets ink text and a 2px brand underline. */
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
              'relative flex items-center rounded-md px-3 text-[15px] transition-colors duration-150',
              focusRing,
              on
                ? 'font-semibold text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:bg-brand'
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
