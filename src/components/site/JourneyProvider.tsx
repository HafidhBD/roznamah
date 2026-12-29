'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';

type Journey = { count: number; report: (count: number) => void };

const JourneyContext = createContext<Journey>({ count: 0, report: () => {} });

/** Occasions in the visitor's calendar, shared by the header, the bottom bar and the stage pages. */
export const useJourney = () => useContext(JourneyContext);

/** A stage page tells the navigation how many occasions the calendar holds now. */
export function useReportCount(count: number) {
  const { report } = useJourney();
  useEffect(() => report(count), [count, report]);
}

/**
 * Wraps the site. Browser Back and Forward restore the page as the server first sent it, which hid
 * everything added since; so after a history move to another page the route is fetched again, and the page
 * (keyed on the draft's `updatedAt`) remounts with the saved state. Until then it is dimmed and inert.
 */
export function JourneyProvider({ initialCount, children }: { initialCount: number; children: ReactNode }) {
  const [count, setCount] = useState(initialCount);
  const router = useRouter();
  const pathname = usePathname();
  const shown = useRef(pathname);
  /** The page a history move is heading to; the move may land before or after the page it left had settled. */
  const heading = useRef<string | null>(null);
  const [refreshing, startRefresh] = useTransition();

  useEffect(() => {
    const onPop = () => {
      heading.current = window.location.pathname;
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    if (heading.current !== pathname) return;
    heading.current = null;
    startRefresh(() => router.refresh());
  }, [pathname, router]);

  const value = useMemo(() => ({ count, report: setCount }), [count]);
  return (
    <JourneyContext.Provider value={value}>
      <div className="contents" data-refreshing={refreshing || undefined}>
        {children}
      </div>
    </JourneyContext.Provider>
  );
}
