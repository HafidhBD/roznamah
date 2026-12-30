/**
 * Occasions the visitor took out of the suggested calendar, remembered in this browser so that asking for
 * suggestions again (after changing an answer) does not put them back.
 */
const KEY = 'rz_declined';

export function declined(): Set<string> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter((v) => typeof v === 'string') : []);
  } catch {
    return new Set();
  }
}

export function setDeclined(ids: Iterable<string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...ids].slice(-500)));
  } catch {
    // Storage blocked or full: the calendar itself is still right.
  }
}

export function decline(ids: string[]) {
  setDeclined([...declined(), ...ids]);
}

export function undecline(ids: string[]) {
  const all = declined();
  for (const id of ids) all.delete(id);
  setDeclined(all);
}

/**
 * What asking for suggestions does to the calendar: everything now suggested goes in, except what was declined,
 * and what an earlier answer had brought in but no longer fits goes out.
 */
export function reconcile(input: {
  before: string[];
  now: string[];
  has: (id: string) => boolean;
  declined: Set<string>;
}): { add: string[]; remove: string[] } {
  const now = new Set(input.now);
  return {
    add: input.now.filter((id) => !input.has(id) && !input.declined.has(id)),
    remove: input.before.filter((id) => !now.has(id) && input.has(id)),
  };
}
