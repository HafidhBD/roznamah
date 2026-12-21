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
          'tabular min-h-9 rounded-lg border border-line-strong bg-white/60 px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-brand hover:bg-white hover:text-brand',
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
    <header className="sticky top-0 z-40 border-b border-line bg-table">
      <Container className="flex h-16 items-stretch justify-between gap-4">
        <div className="flex items-stretch gap-8">
          <div className="flex items-baseline gap-2.5 self-center">
            <Link
              href="/"
              data-testid="brand"
              className={cx('rounded-md font-display text-[21px] leading-none font-bold text-brand', focusRing)}
            >
              {t(lang, 'brand.name')}
            </Link>
            <span className="border-s border-line-strong ps-2.5 text-xs leading-none text-muted">
              {t(lang, 'brand.byWaves')}
            </span>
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
