'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx, focusRing } from '@/components/ui';
import { isActive, type NavItem } from './nav';

/** Desktop links in the header; the current page gets ink text and a 2px brand underline. */
export function NavLinks({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="hidden items-center gap-1 md:flex">
      {items.map((n) => {
        const on = isActive(pathname, n.href);
        return (
          <Link
            key={n.id}
            href={n.href}
            data-testid={`nav-${n.id}`}
            aria-current={on ? 'page' : undefined}
            className={cx(
              'flex min-h-9 items-center rounded-full px-4 text-[15px] transition-colors duration-150',
              focusRing,
              on ? 'bg-brand-soft font-semibold text-brand' : 'text-muted hover:bg-bg-subtle hover:text-ink',
            )}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
