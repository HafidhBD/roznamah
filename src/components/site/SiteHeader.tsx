import Link from 'next/link';
import { buttonClass, cx, focusRing, Container } from '@/components/ui';
import { t, type Lang } from '@/i18n';
import { toggleLang } from '@/app/lang-actions';
import { NavLinks } from './NavLinks';
import type { NavItem } from './nav';

/** Language switch: a form posting to the server action, so it works without JS. */
export function LangToggle({ lang, testId }: { lang: Lang; testId: string }) {
  return (
    <form action={toggleLang}>
      <button
        type="submit"
        data-testid={testId}
        aria-label={t(lang, 'lang.toggleLabel')}
        className={cx(
          'min-h-9 rounded-ctl border border-line-strong px-3 font-label text-sm font-medium text-ink transition-colors duration-150 hover:border-brand hover:text-brand',
          focusRing,
        )}
      >
        {t(lang, 'lang.toggle')}
      </button>
    </form>
  );
}

export function SiteHeader({ lang, items }: { lang: Lang; items: NavItem[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <Container className="flex h-16 items-stretch justify-between gap-4">
        <div className="flex items-stretch gap-8">
          <div className="flex items-baseline gap-2 self-center">
            <Link
              href="/"
              data-testid="brand"
              className={cx('rounded-tag font-display text-2xl leading-none font-black text-brand', focusRing)}
            >
              {t(lang, 'brand.name')}
            </Link>
            <span className="font-label text-xs font-medium text-muted">{t(lang, 'brand.byWaves')}</span>
          </div>
          <NavLinks items={items} label={t(lang, 'nav.primary')} />
        </div>
        <div className="flex items-center gap-2">
          <LangToggle lang={lang} testId="lang-toggle" />
          <div className="hidden md:block">
            <Link href="/#plan" data-testid="header-start" className={buttonClass('primary', 'sm')}>
              {t(lang, 'nav.start')}
            </Link>
          </div>
        </div>
      </Container>
    </header>
  );
}
