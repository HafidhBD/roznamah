import { headers } from 'next/headers';
import { CSP_HEADER } from '@/lib/csp';

/** Prints the policy the proxy made for this request; first in <head> of the root layouts. */
export async function ContentPolicy() {
  const policy = (await headers()).get(CSP_HEADER);
  return policy ? <meta httpEquiv="Content-Security-Policy" content={policy} /> : null;
}
