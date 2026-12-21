import { t, type Lang, type MessageKey } from '@/i18n';

const STEPS = [1, 2, 3] as const;

/** Three plain steps: choose, refine, download. Says only what the product does today. */
export function HowItWorks({ lang }: { lang: Lang }) {
  return (
    <section data-testid="how-it-works" aria-labelledby="how-title" className="pt-4">
      <h2 id="how-title" className="font-display text-2xl font-bold text-ink md:text-[32px]">
        {t(lang, 'home.how.title')}
      </h2>
      <ol className="mt-8 grid gap-px border border-line bg-line md:grid-cols-3">
        {STEPS.map((n) => (
          <li key={n} className="flex flex-col gap-2 bg-surface p-6 md:p-7">
            <span className="tabular flex size-8 items-center justify-center rounded-tag border border-ink font-display text-sm font-semibold text-ink">{n}</span>
            <h3 className="mt-3 font-display text-lg font-semibold text-ink">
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
