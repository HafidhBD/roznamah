import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // On top of Traefik's (HSTS, no framing, no sniffing; deploy/docker-compose.prod.yml). The content policy is in
  // the page itself (src/lib/csp.ts), because Traefik's own header replaces one sent from here.
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
    // Artwork and fonts: kept by the browser, and refreshed in the background after a day. A changed picture gets a
    // new file name when it must show at once.
    {
      source: '/:dir(hero|plan|band|brand|calendar)/:file*.:ext(webp|png|jpg)',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }],
    },
    {
      source: '/fonts/:file*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    },
  ],
  // The e2e runner uses its own build dir so it can run beside a developer's `next dev` (one per distDir).
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // No dev-tools badge in e2e screenshots (it overlaps the mobile bottom nav).
  ...(process.env.E2E === '1' ? { devIndicators: false as const } : {}),
  // Loaded from node_modules at runtime, not bundled: native image libraries, and exceljs, whose zip reader
  // (unused here) names an optional AWS package the bundler cannot find.
  serverExternalPackages: ['sharp', 'node-vibrant', 'exceljs'],
};

export default nextConfig;
