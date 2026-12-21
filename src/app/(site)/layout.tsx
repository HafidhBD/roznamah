import type { Metadata } from 'next';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/readex-pro/600.css';
import '@fontsource/readex-pro/700.css';
import '@fontsource/noto-kufi-arabic/600.css';
import '@fontsource/noto-kufi-arabic/700.css';
import '@fontsource/noto-kufi-arabic/800.css';
import '../globals.css';
import { getLang, t, type MessageKey } from '@/i18n';
import { MobileNav } from '@/components/site/MobileNav';
import type { NavItem } from '@/components/site/nav';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';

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

const NAV: { href: string; key: MessageKey; id: NavItem['id'] }[] = [
  { href: '/', key: 'nav.home', id: 'home' },
  { href: '/calendar', key: 'nav.calendar', id: 'calendar' },
  { href: '/studio', key: 'nav.studio', id: 'studio' },
];

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const items: NavItem[] = NAV.map((n) => ({
    href: n.href,
    id: n.id,
    label: t(lang, n.key),
  }));

  return (
    <html lang={lang} dir={dir} data-scroll-behavior="smooth" data-site="">
      <body className="flex min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
        <SiteHeader lang={lang} items={items} />
        <main className="flex-1 py-8 md:py-12">{children}</main>
        <SiteFooter lang={lang} />
        <MobileNav items={items} label={t(lang, 'nav.mobile')} />
      </body>
    </html>
  );
}
