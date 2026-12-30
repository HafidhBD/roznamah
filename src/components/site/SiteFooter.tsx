import Link from 'next/link';
import { cx, focusRing, Container } from '@/components/ui';
import { t, type Lang } from '@/i18n';
import { LangToggle } from './SiteHeader';

/** The colophon: a hard rule, the Waves mark, the service line, privacy and language. */
export function SiteFooter({ lang }: { lang: Lang }) {
  return (
    <footer data-testid="site-footer" className="border-t border-line bg-surface">
      <Container className="flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand mark, intrinsic size known */}
          <img
            src="/brand/waves-small.png"
            alt={t(lang, 'footer.wavesLogo')}
            data-testid="footer-waves-logo"
            width={400}
            height={147}
            loading="lazy"
            className="h-8 w-auto"
          />
          <span aria-hidden className="h-8 w-px bg-line" />
          <p className="font-label text-sm text-muted">{t(lang, 'footer.service')}</p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/privacy"
            data-testid="footer-privacy"
            className={cx(
              'rounded-tag font-label text-sm text-muted underline-offset-4 hover:text-brand hover:underline',
              focusRing,
            )}
          >
            {t(lang, 'footer.privacy')}
          </Link>
          <LangToggle lang={lang} testId="footer-lang-toggle" />
        </div>
      </Container>
    </footer>
  );
}
