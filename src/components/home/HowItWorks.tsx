import { ColorBar, RegMark } from '@/components/site/press';
import { t, type Lang, type MessageKey } from '@/i18n';

const STEPS = [1, 2, 3] as const;

/**
 * The job's route through the press, read as one ticket: choose, refine, download. Registration
 * targets mark the stations along a dashed run line. Says only what the product does today.
 */
export function HowItWorks({ lang }: { lang: Lang }) {
  return (
    <section data-testid="how-it-works" aria-labelledby="how-title">
      <div className="overflow-hidden rounded-[3px] bg-white shadow-paper">
        <div className="flex items-center justify-between gap-4 border-b border-line bg-bg-subtle px-5 py-3 sm:px-10">
          <h2 id="how-title" className="font-display text-lg font-bold text-ink md:text-xl">
            {t(lang, 'home.how.title')}
          </h2>
          <ColorBar />
        </div>
        <ol className="grid px-5 py-7 sm:px-10 sm:py-9 md:grid-cols-3">
          {STEPS.map((n) => (
            <li key={n} className="flex gap-4 pb-7 last:pb-0 md:flex-col md:pe-8 md:pb-0">
              {/* the run line: down the start edge on phones, across the top from md */}
              <span aria-hidden className="flex shrink-0 flex-col items-center md:flex-row">
                <RegMark className="size-6 text-brand" />
                {n < STEPS.length && (
                  <span className="mt-2 w-0 flex-1 border-s border-dashed border-line-strong md:ms-3 md:mt-0 md:h-0 md:w-auto md:border-s-0 md:border-t" />
                )}
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-display text-lg font-bold text-ink">
                  {t(lang, `home.how.${n}.title` as MessageKey)}
                </h3>
                <p className="max-w-sm text-[15px] leading-[1.8] text-muted">
                  {t(lang, `home.how.${n}.body` as MessageKey)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
