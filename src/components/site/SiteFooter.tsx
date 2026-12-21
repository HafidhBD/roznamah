import Link from 'next/link';
import { cx, focusRing, Container } from '@/components/ui';
import { t, type Lang } from '@/i18n';
import { LangToggle } from './SiteHeader';

export function SiteFooter({ lang }: { lang: Lang }) {
  return (
    <footer data-testid="site-footer" className="mt-16 bg-lav">
      <Container className="flex flex-col gap-5 py-9 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand mark, intrinsic size known */}
          <img
            src="/brand/waves.png"
            alt={t(lang, 'footer.wavesLogo')}
            data-testid="footer-waves-logo"
            width={2364}
            height={870}
            className="h-8 w-auto self-start mix-blend-multiply sm:self-auto"
          />
          <p className="flex flex-col gap-0.5 text-sm text-[#5a4a6b]">
            <span className="font-display font-semibold text-lav-ink">{t(lang, 'brand.tagline')}</span>
            <span>{t(lang, 'footer.service')}</span>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/privacy"
            data-testid="footer-privacy"
            className={cx(
              'rounded-full text-sm text-[#5a4a6b] underline-offset-4 hover:text-ink hover:underline',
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
