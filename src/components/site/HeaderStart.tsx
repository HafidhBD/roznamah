'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { buttonClass } from '@/components/ui';
import { useJourney } from './JourneyProvider';

/** «ابدأ» is for visitors who have not started; mid-journey it would read as starting over. */
export function HeaderStart({ label }: { label: string }) {
  const pathname = usePathname();
  const { count } = useJourney();
  if (count > 0 || pathname === '/calendar' || pathname === '/studio' || pathname.startsWith('/download/')) return null;
  return (
    <div className="hidden lg:block">
      <Link href="/#plan" data-testid="header-start" className={buttonClass('primary', 'sm')}>
        {label}
      </Link>
    </div>
  );
}
