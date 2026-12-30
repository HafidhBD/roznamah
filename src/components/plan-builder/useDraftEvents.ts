'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReportCount } from '@/components/site/JourneyProvider';
import type { CalendarEventView } from '@/lib/draft';
import { decline, undecline } from './declined';

export type CustomPayload = { titleAr: string; titleEn?: string; date: string; color?: string };
export type DraftAction = 'add' | 'remove';
export type CustomResult = { ok: true } | { ok: false; error: string };

type Ops = Map<string, DraftAction>;

/** The last save under way, kept outside React: a page opened before it ends takes its result. */
let syncing: Promise<CalendarEventView[] | null> | null = null;

async function send(ops: Ops): Promise<CalendarEventView[] | null> {
  const ids = (action: DraftAction) => [...ops].filter(([, a]) => a === action).map(([id]) => id);
  try {
    const res = await fetch('/api/draft/events', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ add: ids('add'), remove: ids('remove') }),
      keepalive: true,
    });
    return res.ok ? (await res.json()).events : null;
  } catch {
    return null;
  }
}

/**
 * Client state for the events in the visitor's draft calendar. Adding and removing show at once and are saved
 * behind the visitor: one request at a time, whatever was pressed meanwhile going out together in the next.
 * `isBusy` says a change is still being saved; a change that fails is undone and reported in `failure`.
 */
export function useDraftEvents(initial: CalendarEventView[]) {
  const [events, setEvents] = useState(initial);
  const [ops, setOps] = useState<Ops>(new Map());
  /** Last failed action, so the page can show feedback (DraftFailureAlert). */
  const [failure, setFailure] = useState<DraftAction | null>(null);

  const waiting = useRef<Ops>(new Map());
  const sending = useRef<Ops>(new Map());
  const show = () => setOps(new Map([...sending.current, ...waiting.current]));

  const run = useCallback(async () => {
    if (sending.current.size) return;
    while (waiting.current.size) {
      const batch = waiting.current;
      sending.current = batch;
      waiting.current = new Map();
      syncing = send(batch);
      const saved = await syncing;
      syncing = null;
      sending.current = new Map();
      if (saved) setEvents(saved);
      else setFailure([...batch.values()].includes('add') ? 'add' : 'remove');
      show();
    }
  }, []);

  const change = useCallback(
    (add: string[], remove: string[]) => {
      if (!add.length && !remove.length) return;
      setFailure(null);
      for (const id of add) waiting.current.set(id, 'add');
      for (const id of remove) waiting.current.set(id, 'remove');
      show();
      void run();
    },
    [run],
  );

  useEffect(() => {
    let left = false;
    void syncing?.then((saved) => saved && !left && setEvents(saved));
    return () => {
      left = true;
    };
  }, []);

  /** Adds a custom occasion; the API's error code is returned for inline display. */
  const addCustom = useCallback(async (custom: CustomPayload): Promise<CustomResult> => {
    // After any save under way, whose list would otherwise arrive later without this occasion.
    await syncing;
    try {
      const res = await fetch('/api/draft/events', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ custom }),
      });
      if (res.ok) {
        setEvents((await res.json()).events);
        return { ok: true };
      }
      const body = await res.json().catch(() => ({}));
      return { ok: false, error: typeof body.error === 'string' ? body.error : 'unknown' };
    } catch {
      return { ok: false, error: 'network' };
    }
  }, []);

  // Rows are removed by row id (custom occasions have no event id), catalogue occasions by event id.
  const shown = useMemo(
    () => events.filter((e) => ops.get(e.id) !== 'remove' && !(e.eventId && ops.get(e.eventId) === 'remove')),
    [events, ops],
  );
  const added = useMemo(() => {
    const ids = new Set(shown.flatMap((e) => (e.eventId ? [e.eventId] : [])));
    const rows = new Set(shown.map((e) => e.id));
    for (const [id, action] of ops) if (action === 'add' && !rows.has(id)) ids.add(id);
    return ids;
  }, [shown, ops]);
  const count = added.size + shown.filter((e) => !e.eventId).length;
  useReportCount(count);

  return {
    events: shown,
    count,
    has: useCallback((eventId: string) => added.has(eventId), [added]),
    isBusy: useCallback((id: string) => ops.has(id), [ops]),
    /** The visitor's own choice of occasion, remembered for the next time suggestions are asked for. */
    add: useCallback(
      (eventIds: string[]) => {
        undecline(eventIds);
        change(eventIds, []);
      },
      [change],
    ),
    remove: useCallback(
      (eventIds: string[]) => {
        decline(eventIds);
        change([], eventIds);
      },
      [change],
    ),
    /** Removes a draft row by its row id (a custom occasion has no other). */
    removeRow: useCallback(
      (rowId: string) => {
        const eventId = events.find((e) => e.id === rowId)?.eventId;
        if (eventId) decline([eventId]);
        change([], [rowId]);
      },
      [change, events],
    ),
    /** Adds and removes in one save, without counting as the visitor's own choice. */
    change,
    addCustom,
    failure,
    clearFailure: useCallback(() => setFailure(null), []),
  };
}
