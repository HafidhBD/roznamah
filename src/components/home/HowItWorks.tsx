import { t, type Lang, type MessageKey } from '@/i18n';

const STEPS = [1, 2, 3] as const;

/** Three plain steps: choose, refine, download. Says only what the product does today. */
export function HowItWorks({ lang }: { lang: Lang }) {
  return (
    <section data-testid="how-it-works" aria-labelledby="how-title" className="pt-2">
      <h2 id="how-title" className="font-display text-[28px] font-extrabold text-ink md:text-[36px]">
        {t(lang, 'home.how.title')}
      </h2>
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {STEPS.map((n) => (
          <li key={n} className="flex flex-col gap-2 rounded-card bg-surface p-6 ring-1 ring-line md:p-7">
            <span className="tabular flex size-9 items-center justify-center rounded-full bg-night font-display text-sm font-bold text-white">{n}</span>
            <h3 className="mt-3 font-display text-lg font-bold text-ink">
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
