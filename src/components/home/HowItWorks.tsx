import { t, type Lang, type MessageKey } from '@/i18n';

const STEPS = [1, 2, 3] as const;

/** Three plain steps: choose, refine, download. Says only what the product does today. */
export function HowItWorks({ lang }: { lang: Lang }) {
  return (
    <section data-testid="how-it-works" aria-labelledby="how-title" className="border-t border-line pt-12 md:pt-16">
      <h2 id="how-title" className="font-display text-2xl font-semibold text-ink md:text-[28px]">
        {t(lang, 'home.how.title')}
      </h2>
      <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
        {STEPS.map((n) => (
          <li key={n} className="flex flex-col gap-2">
            <span className="font-display text-2xl font-bold text-brand tabular">{n}</span>
            <h3 className="font-display text-lg font-semibold text-ink">
              {t(lang, `home.how.${n}.title` as MessageKey)}
            </h3>
            <p className="max-w-sm text-[15px] leading-relaxed text-muted">
              {t(lang, `home.how.${n}.body` as MessageKey)}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
