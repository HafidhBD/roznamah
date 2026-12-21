import { t, type Lang, type MessageKey } from '@/i18n';

const STEPS = [1, 2, 3] as const;

/** Three plain steps: choose, refine, download, as stops along one line. Says only what the product does today. */
export function HowItWorks({ lang }: { lang: Lang }) {
  return (
    <section data-testid="how-it-works" aria-labelledby="how-title" className="flex flex-col gap-8">
      <h2 id="how-title" className="font-display text-[28px] leading-tight font-bold text-ink md:text-[34px]">
        {t(lang, 'home.how.title')}
      </h2>
      <ol className="relative grid gap-8 md:grid-cols-3 md:gap-10">
        <span
          aria-hidden
          className="absolute inset-y-4 start-[19px] w-0.5 rounded-full bg-lav-strong md:inset-x-5 md:inset-y-auto md:top-[19px] md:h-0.5 md:w-auto"
        />
        {STEPS.map((n) => (
          <li key={n} className="relative flex gap-4 md:flex-col md:gap-4">
            <span className="tabular flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-lav-strong bg-surface font-display text-lg font-semibold text-brand">
              {n}
            </span>
            <span className="flex flex-col gap-1.5">
              <h3 className="font-display text-xl font-semibold text-ink">
                {t(lang, `home.how.${n}.title` as MessageKey)}
              </h3>
              <p className="max-w-sm text-[16px] leading-relaxed text-muted">
                {t(lang, `home.how.${n}.body` as MessageKey)}
              </p>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
