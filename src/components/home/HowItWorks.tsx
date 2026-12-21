import Link from 'next/link';
import { buttonClass, Container } from '@/components/ui';
import { t, type Lang, type MessageKey } from '@/i18n';

const STEPS = [1, 2, 3] as const;

/**
 * The closing band: the whole route in three plain steps on the purple field, numerals set large in
 * outline. Says only what the product does today.
 */
export function HowItWorks({ lang }: { lang: Lang }) {
  return (
    <section data-testid="how-it-works" aria-labelledby="how-title" className="rz-band">
      <Container className="flex flex-col gap-12 py-16 md:gap-16 md:py-24">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="how-title" className="font-display text-[44px] leading-[1.05] font-black text-white md:text-[64px]">
            {t(lang, 'home.how.title')}
          </h2>
          <Link href="#plan" className={buttonClass('inverse', 'md')}>
            {t(lang, 'plan.hero.cta')}
          </Link>
        </div>
        <ol className="grid border-t border-brand-rule md:grid-cols-3">
          {STEPS.map((n) => (
            <li
              key={n}
              className="flex gap-5 border-b border-brand-rule py-8 md:flex-col md:gap-6 md:border-b-0 md:px-10 md:py-10 md:first:ps-0 md:last:pe-0 md:not-last:border-e"
            >
              <span
                aria-hidden
                className="rz-outline-light tabular shrink-0 font-display text-[72px] leading-[0.8] font-black md:text-[112px]"
              >
                {n}
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-2xl font-extrabold text-white">
                  {t(lang, `home.how.${n}.title` as MessageKey)}
                </h3>
                <p className="max-w-sm text-base leading-[1.8] text-on-brand-muted">
                  {t(lang, `home.how.${n}.body` as MessageKey)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
