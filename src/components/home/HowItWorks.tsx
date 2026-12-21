import { Fragment } from 'react';
import Link from 'next/link';
import { buttonClass, Container } from '@/components/ui';
import { t, type Lang, type MessageKey } from '@/i18n';

const STEPS = [1, 2, 3] as const;

/** A drawn arrow pointing along the reading direction (left in Arabic, right in English). */
const Arrow = () => (
  <svg
    viewBox="0 0 48 24"
    aria-hidden
    className="inline-block h-[0.42em] w-[0.85em] shrink-0 self-center text-on-brand-faint rtl:rotate-180"
  >
    <path
      d="M2 12h42M34 3l10 9-10 9"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
  </svg>
);

/**
 * The closing band, set as the poster's colophon: the whole route as one display line
 * («اختر ← عدّل ← حمّل»), one sentence that says only what the product does today, and the action.
 */
export function HowItWorks({ lang }: { lang: Lang }) {
  return (
    <section data-testid="how-it-works" aria-labelledby="how-title" className="rz-band">
      <Container className="flex flex-col items-start gap-8 py-16 md:gap-10 md:py-24">
        <h2
          id="how-title"
          className="flex flex-wrap items-center gap-x-[0.3em] gap-y-2 font-display text-[44px] leading-[1.1] font-black text-white md:text-[72px] lg:text-[88px]"
        >
          <span className="sr-only">{t(lang, 'home.how.title')}: </span>
          {STEPS.map((n, i) => (
            <Fragment key={n}>
              {i > 0 && <Arrow />}
              <span>{t(lang, `home.how.${n}.title` as MessageKey)}</span>
            </Fragment>
          ))}
        </h2>
        <p className="max-w-2xl border-t border-brand-rule pt-6 text-[17px] leading-[1.8] text-on-brand-muted md:text-lg">
          {t(lang, 'home.how.body')}
        </p>
        <Link href="#plan" className={buttonClass('inverse', 'lg')}>
          {t(lang, 'plan.hero.cta')}
        </Link>
      </Container>
    </section>
  );
}
