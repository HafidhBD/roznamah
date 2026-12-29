/**
 * Content policy of every page: scripts run only with this response's nonce (Next puts it on its own), so
 * markup that slipped into a page could not run code or send data elsewhere. The proxy makes it per request;
 * the root layouts print it as a <meta>, since Traefik's header would replace ours (framing is its part).
 */
export const CSP_HEADER = 'content-security-policy';
const TURNSTILE = 'https://challenges.cloudflare.com';

export function contentPolicy(nonce: string, dev = process.env.NODE_ENV !== 'production'): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    // React style attributes and the calendar document's own colours.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self' ${TURNSTILE}`,
    `frame-src ${TURNSTILE}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}
