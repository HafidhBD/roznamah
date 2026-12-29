import localFont from 'next/font/local';

/**
 * Thmanyah Sans (ثمانية), the public site's one typeface: text, headings and labels. The files are the
 * foundry's own, unmodified, and are bundled into the build (served from hashed paths), never offered as a
 * download. Weights the site asks for that the family lacks resolve to the nearest: 600 → Bold, 800 → Black.
 */
export const thmanyah = localFont({
  src: [
    { path: './thmanyah/thmanyahsans-Light.otf', weight: '300', style: 'normal' },
    { path: './thmanyah/thmanyahsans-Regular.otf', weight: '400', style: 'normal' },
    { path: './thmanyah/thmanyahsans-Medium.otf', weight: '500', style: 'normal' },
    { path: './thmanyah/thmanyahsans-Bold.otf', weight: '700', style: 'normal' },
    { path: './thmanyah/thmanyahsans-Black.otf', weight: '900', style: 'normal' },
  ],
  variable: '--font-thmanyah',
  display: 'swap',
});
