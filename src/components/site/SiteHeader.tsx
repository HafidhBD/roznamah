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
          {/* The Waves mark, a hairline, then the calendar's name: one link home. */}
          <Link
            href="/"
            data-testid="brand"
            className={cx('flex items-center gap-2.5 self-center rounded-tag sm:gap-3.5', focusRing)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- small, sized by CSS; the name beside it says Waves */}
            <img src="/brand/waves-small.png" alt="" width={400} height={147} className="h-[23px] w-auto shrink-0 sm:h-7 xl:h-[30px]" />
            <span className="h-6 w-px shrink-0 bg-line-strong max-[350px]:hidden sm:h-7 md:max-lg:hidden" aria-hidden />
            <span className="font-display text-[17px] leading-none font-bold whitespace-nowrap text-brand max-[350px]:sr-only max-[389px]:text-[15px] sm:text-lg md:max-lg:sr-only xl:rtl:text-[22px]">
              {t(lang, 'brand.name')}
            </span>
          </Link>
          <HeaderSteps items={items} label={t(lang, 'nav.steps')} />
        </div>
        <div className="flex items-center gap-2">
          <LangToggle lang={lang} testId="lang-toggle" />
          <HeaderStart label={t(lang, 'nav.start')} />
        </div>
      </Container>
    </header>
  );
}
