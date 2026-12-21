import Link from 'next/link';
import { buttonClass, cx, focusRing, Container } from '@/components/ui';
import { t, type Lang } from '@/i18n';
import { toggleLang } from '@/app/lang-actions';
import { NavLinks } from './NavLinks';
import type { NavItem } from './nav';
import { YearMark } from './YearMark';

/** Language switch: a form posting to the server action, so it works without JS. */
export function LangToggle({ lang, testId }: { lang: Lang; testId: string }) {
  return (
    <form action={toggleLang}>
      <button
        type="submit"
        data-testid={testId}
        aria-label={t(lang, 'lang.toggleLabel')}
        className={cx(
          'min-h-9 rounded-full border border-line bg-surface px-3.5 text-sm font-medium text-ink transition-colors duration-200 hover:border-[#cdb9de] hover:bg-lav',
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
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6 lg:gap-10">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              data-testid="brand"
              className={cx(
                'flex items-center gap-2.5 rounded-lg font-display text-[22px] leading-none font-bold text-brand',
                focusRing,
              )}
            >
              <YearMark className="h-8 w-7 shrink-0" />
              {t(lang, 'brand.name')}
            </Link>
            <span className="self-end pb-1 text-[13px] text-muted">{t(lang, 'brand.byWaves')}</span>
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
