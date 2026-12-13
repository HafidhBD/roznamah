'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Container } from '@/components/ui';

/** Pages that use the wide container; the header and footer follow them so their edges line up. */
const WIDE = ['/studio'];

export function ShellContainer({ className, children }: { className?: string; children: ReactNode }) {
  const pathname = usePathname();
  const wide = WIDE.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  return (
    <Container size={wide ? 'wide' : 'default'} className={className}>
      {children}
    </Container>
  );
}
