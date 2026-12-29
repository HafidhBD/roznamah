import Link from 'next/link';
import { cx, focusRing, Container } from '@/components/ui';
import { t, type Lang } from '@/i18n';
import { toggleLang } from '@/app/lang-actions';
import { HeaderStart } from './HeaderStart';
import { HeaderSteps } from './JourneyNav';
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
        <div className="flex items-stretch gap-5 lg:gap-8">
          <div className="flex items-baseline self-center">
            <Link
              href="/"
              data-testid="brand"
              className={cx(
                'rounded-tag font-display text-lg leading-none font-black whitespace-nowrap text-brand lg:text-2xl',
                focusRing,
              )}
            >
              {t(lang, 'brand.name')}
            </Link>
          </div>
          <HeaderSteps items={items} label={t(lang, 'nav.steps')} doneLabel={t(lang, 'nav.done')} />
        </div>
        <div className="flex items-center gap-2">
          <LangToggle lang={lang} testId="lang-toggle" />
          <HeaderStart label={t(lang, 'nav.start')} />
        </div>
      </Container>
    </header>
  );
}
