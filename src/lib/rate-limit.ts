/**
 * Fixed-window limits held in this process. The site runs as one app container, so no shared store is
 * needed; a restart clears them. Kept on globalThis because Next bundles the proxy and the routes apart.
 */
type Window = { count: number; resetAt: number };
const store = globalThis as unknown as { __roznamahLimits?: Map<string, Window> };
const windows = (store.__roznamahLimits ??= new Map());
/** Past this many keys the expired ones are dropped, so a flood of addresses cannot grow memory. */
const SWEEP_AT = 5_000;
const MAX_KEYS = 50_000;

/** Counts one use of `key`; false once it was used more than `max` times within `windowMs`. */
export function allow(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const w = windows.get(key);
  if (w && w.resetAt > now) return ++w.count <= max;
  if (windows.size >= SWEEP_AT) {
    for (const [k, v] of windows) if (v.resetAt <= now) windows.delete(k);
    if (windows.size >= MAX_KEYS) windows.clear();
  }
  windows.set(key, { count: 1, resetAt: now + windowMs });
  return true;
}

type Rule = { name: string; max: number; windowMs: number; match: (method: string, path: string) => boolean };
const MINUTE = 60_000;
/** Sign-in links asked for by one address. The form checks it itself: a server action can be posted to any page. */
const SIGN_IN = { max: 5, windowMs: 15 * MINUTE };
export const allowSignIn = (ip: string) => allow(`sign-in:${ip}`, SIGN_IN.max, SIGN_IN.windowMs);

/** Per address and generous: an office shares one, and the studio saves on every pause in typing. */
const RULES: Rule[] = [
  { name: 'auth', ...SIGN_IN, match: (m, p) => m === 'POST' && p.startsWith('/api/auth/signin') },
  { name: 'logo', max: 30, windowMs: 10 * MINUTE, match: (m, p) => m === 'POST' && p === '/api/draft/logo' },
  { name: 'download', max: 40, windowMs: 10 * MINUTE, match: (m, p) => m === 'POST' && p === '/api/downloads' },
  { name: 'api', max: 600, windowMs: MINUTE, match: (_m, p) => p.startsWith('/api/') },
];

/** False when this address asked too often for what it is asking now. */
export function allowRequest(method: string, path: string, ip: string, now?: number): boolean {
  const rule = RULES.find((r) => r.match(method, path));
  return !rule || allow(`${rule.name}:${ip}`, rule.max, rule.windowMs, now);
}
