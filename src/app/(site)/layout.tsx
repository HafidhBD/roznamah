import type { Metadata } from 'next';
import '../globals.css';
import { ContentPolicy } from '@/components/ContentPolicy';
import { getLang, t, type MessageKey } from '@/i18n';
import { BottomSteps } from '@/components/site/JourneyNav';
import { JourneyProvider } from '@/components/site/JourneyProvider';
import { DOWNLOAD_HREF, type NavItem } from '@/components/site/nav';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { countDraftEvents } from '@/lib/draft';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const brand = t(lang, 'brand.name');
  return {
    title: {
      default: `${brand} — ${t(lang, 'brand.tagline')}`,
      template: `%s — ${brand}`,
    },
    description: t(lang, 'plan.hero.subtitle'),
  };
}

/** The journey's four stages, in order: they are the site's only navigation. */
const NAV: { href: string; key: MessageKey; id: NavItem['id'] }[] = [
  { href: '/#plan', key: 'nav.occasions', id: 'home' },
  { href: '/calendar', key: 'nav.calendar', id: 'calendar' },
  { href: '/studio', key: 'nav.studio', id: 'studio' },
  { href: DOWNLOAD_HREF, key: 'nav.download', id: 'download' },
];

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [lang, count] = await Promise.all([getLang(), countDraftEvents()]);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const items: NavItem[] = NAV.map((n) => ({
    href: n.href,
    id: n.id,
    label: t(lang, n.key),
    doneLabel: t(lang, n.id === 'home' ? 'nav.doneF' : 'nav.done'),
  }));

  return (
    <html lang={lang} dir={dir} data-scroll-behavior="smooth">
      <head>
        <ContentPolicy />
        {/* The weights the first screen is set in, the site's name included; the others load when a page uses them. */}
        {['Regular', 'Medium', 'Bold'].map((w) => (
          <link
            key={w}
            rel="preload"
            as="font"
            type="font/woff2"
            href={`/fonts/thmanyah/thmanyahsans-${w}.woff2`}
            crossOrigin="anonymous"
          />
        ))}
      </head>
      <body
        className="rz-poster flex min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0"
      >
        <JourneyProvider initialCount={count}>
          <SiteHeader lang={lang} items={items} />
          <main className="flex-1">{children}</main>
          <SiteFooter lang={lang} />
          <BottomSteps items={items} label={t(lang, 'nav.steps')} />
        </JourneyProvider>
      </body>
    </html>
  );
}
