import Link from 'next/link';
import { cx, focusRing } from '@/components/ui';
import { t, type Lang } from '@/i18n';
import { ShellContainer } from './ShellContainer';
import { LangToggle } from './SiteHeader';

export function SiteFooter({ lang }: { lang: Lang }) {
  return (
    <footer data-testid="site-footer" className="mt-16 border-t border-line bg-bg-subtle">
      <ShellContainer className="flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand mark, intrinsic size known */}
          <img
            src="/brand/waves.png"
            alt={t(lang, 'footer.wavesLogo')}
            data-testid="footer-waves-logo"
            width={2364}
            height={870}
            className="h-7 w-auto mix-blend-multiply"
          />
          <p className="text-sm text-muted">{t(lang, 'footer.service')}</p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/privacy"
            data-testid="footer-privacy"
            className={cx('rounded-md text-sm text-muted underline-offset-4 hover:text-ink hover:underline', focusRing)}
          >
            {t(lang, 'footer.privacy')}
          </Link>
          <LangToggle lang={lang} testId="footer-lang-toggle" />
        </div>
      </ShellContainer>
    </footer>
  );
}
