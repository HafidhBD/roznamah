const IP_LIKE = /^[0-9A-Fa-f:.]{2,45}$/;
const ipOrNull = (v: string | null | undefined) => {
  const ip = v?.trim();
  return ip && IP_LIKE.test(ip) ? ip : null;
};

/**
 * Client IP. Behind Traefik (which appends the peer address to X-Forwarded-For) the entries on
 * the left are client-controlled, so count from the right: with TRUSTED_PROXY_HOPS = n (default 1)
 * the n-th entry from the right. Fallback X-Real-IP, then 'unknown'. With
 * TRUST_CF_CONNECTING_IP=true (only when Cloudflare is in front), CF-Connecting-IP wins.
 */
export function clientIp(req: { headers: Pick<Headers, 'get'> }): string {
  if (process.env.TRUST_CF_CONNECTING_IP === 'true') {
    const cf = ipOrNull(req.headers.get('cf-connecting-ip'));
    if (cf) return cf;
  }
  const hops = Math.max(1, Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? '1', 10) || 1);
  const xff = (req.headers.get('x-forwarded-for') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (xff.length >= hops) return ipOrNull(xff[xff.length - hops]) ?? 'unknown';
  return ipOrNull(req.headers.get('x-real-ip')) ?? 'unknown';
}
