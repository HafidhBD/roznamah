import { randomBytes } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { clientIp } from '@/lib/client-ip';
import { contentPolicy, CSP_HEADER } from '@/lib/csp';
import { allowRequest } from '@/lib/rate-limit';

// Cheap gate: no session cookie, no admin. The real check (session row + ADMIN_EMAILS) happens in
// getAdminSession(), called by every admin page and route.
const SESSION_COOKIES = ['authjs.session-token', '__Secure-authjs.session-token'];
const isAdminPath = (p: string) => /^\/(?:api\/)?admin(?:\/|$)/.test(p);

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const api = pathname.startsWith('/api/');

  if (process.env.NODE_ENV === 'production' && !allowRequest(req.method, pathname, clientIp(req))) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429, headers: { 'retry-after': '60' } });
  }

  if (
    isAdminPath(pathname) &&
    pathname !== '/admin/sign-in' &&
    !SESSION_COOKIES.some((n) => req.cookies.get(n)?.value)
  ) {
    if (api) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    const url = new URL('/admin/sign-in', req.url);
    url.searchParams.set('callbackUrl', pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
  if (api) return NextResponse.next();

  // Next reads the nonce from this request header and puts it on every script it writes (ContentPolicy prints it).
  const headers = new Headers(req.headers);
  headers.set(CSP_HEADER, contentPolicy(randomBytes(16).toString('base64')));
  return NextResponse.next({ request: { headers } });
}

/** Pages and API routes: not static files, nor the print route (the worker's own browser, behind a secret). */
export const config = { matcher: ['/((?!_next/|print/|brand/|fonts/|.*\\.[a-z0-9]+$).*)', '/api/:path*'] };
