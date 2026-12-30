import { useEffect, useRef, useState } from 'react';
import type { Lang } from '@/i18n/core';
import type { Recommendation, Selections } from '@/lib/recommend';
import { toPreview, type Preview } from './preview';

const WAIT_MS = 180;

/** The suggestions the present answers would bring, asked for again shortly after each change. */
export function useLivePreview(lang: Lang, initial: Preview, sel: Selections, startMonth: string): Preview {
  const [preview, setPreview] = useState(initial);
  const asked = useRef(JSON.stringify([sel, startMonth]));

  useEffect(() => {
    const now = JSON.stringify([sel, startMonth]);
    if (asked.current === now) return;
    const ctl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/recommendations', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ selections: sel, startMonth }),
          signal: ctl.signal,
        });
        if (!res.ok) return;
        const { items }: { items: Recommendation[] } = await res.json();
        asked.current = now;
        setPreview(toPreview(lang, sel, items));
      } catch {
        // The calendar keeps showing the last answer it had; «اقترح المناسبات» reports a failure itself.
      }
    }, WAIT_MS);
    return () => {
      clearTimeout(timer);
      ctl.abort();
    };
  }, [lang, sel, startMonth]);

  return preview;
}
