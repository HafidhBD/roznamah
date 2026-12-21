import Link from 'next/link';
import { cx, focusRing, Container } from '@/components/ui';
import { t, type Lang } from '@/i18n';
import { LangToggle } from './SiteHeader';
import { ColorBar } from './press';

/** The colophon at the table's edge: who made it, the colour bar, privacy and language. */
export function SiteFooter({ lang }: { lang: Lang }) {
  return (
    <footer data-testid="site-footer" className="mt-16 border-t border-line bg-table-edge">
      <Container className="flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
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
        <div className="flex items-center gap-5">
          <ColorBar className="max-sm:hidden" />
          <Link
            href="/privacy"
            data-testid="footer-privacy"
            className={cx('rounded-md text-sm text-muted underline-offset-4 hover:text-ink hover:underline', focusRing)}
          >
            {t(lang, 'footer.privacy')}
          </Link>
          <LangToggle lang={lang} testId="footer-lang-toggle" />
        </div>
      </Container>
    </footer>
  );
}
