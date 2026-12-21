import { t, type Lang, type MessageKey } from '@/i18n';

const STEPS = [1, 2, 3] as const;

/** Three plain steps: choose, refine, download. Says only what the product does today. */
export function HowItWorks({ lang }: { lang: Lang }) {
  return (
    <section
      data-testid="how-it-works"
      aria-labelledby="how-title"
      className="border-t border-line-strong pt-10 md:pt-14"
    >
      <h2 id="how-title" className="font-display text-2xl font-bold text-ink md:text-[28px]">
        {t(lang, 'home.how.title')}
      </h2>
      <ol className="mt-8 grid gap-0 md:mt-10 md:grid-cols-3">
        {STEPS.map((n) => (
          <li
            key={n}
            className="flex flex-col gap-2.5 border-line py-6 first:pt-0 max-md:border-b max-md:last:border-b-0 md:border-s md:px-8 md:py-0 md:first:border-s-0 md:first:ps-0"
          >
            <span
              aria-hidden
              className="tabular flex size-8 items-center justify-center rounded-md border border-line-strong bg-white font-display text-[15px] font-bold text-brand"
            >
              {n}
            </span>
            <h3 className="font-display text-lg font-semibold text-ink">
              {t(lang, `home.how.${n}.title` as MessageKey)}
            </h3>
            <p className="max-w-sm text-[15px] leading-[1.8] text-muted">
              {t(lang, `home.how.${n}.body` as MessageKey)}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
