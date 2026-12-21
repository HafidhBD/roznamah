import { and, asc, count, eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { events, taxonomyTerms } from '@/db/schema';
import { PlanBuilder, type MonthOption, type Taxonomy } from '@/components/plan-builder/PlanBuilder';
import { getDraft, listEventViews, listNationalEventViews, newDraftDesign } from '@/lib/draft';
import { logoUrlFor } from '@/lib/logo';
import { ownLogoPath } from '@/lib/snapshot';
import { assembleSnapshot } from '@/lib/snapshot-core';
import { HeroPreview } from '@/components/home/HeroPreview';
import { HowItWorks } from '@/components/home/HowItWorks';
import Link from 'next/link';
import { getLang, t, type Lang } from '@/i18n';
import type { Selections } from '@/lib/recommend';
import { buttonClass, Container, cx } from '@/components/ui';
import { YearBand, type BandMark } from '@/components/calendar/YearBand';

/** Waves brand colours, for the hero before the visitor has a design. */
const WAVES_PALETTE = { primary: '#662D91', secondary: '#3399D6' };
export const dynamic = 'force-dynamic';

const emptySelections: Selections = {
  sector: null,
  fields: [],
  audiences: [],
  uses: [],
};

/** The next 12 months from today, plus January of next year (the default) if it is not among them. */
function monthOptions(lang: Lang, current: string): MonthOption[] {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  });
  const values: string[] = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1));
    values.push(d.toISOString().slice(0, 10));
  }
  const janNext = `${now.getUTCFullYear() + 1}-01-01`;
  for (const v of [janNext, current]) if (!values.includes(v)) values.push(v);
  values.sort();
  return values.map((value) => ({
    value,
    label:
      fmt.format(new Date(`${value}T12:00:00Z`)) +
      (value === janNext ? ` (${t(lang, 'plan.startMonth.janNext')})` : ''),
  }));
}

export default async function Page() {
  const lang = await getLang();
  const [terms, [{ total }], [{ national }], draft] = await Promise.all([
    db.select().from(taxonomyTerms).where(eq(taxonomyTerms.active, true)).orderBy(asc(taxonomyTerms.sort)),
    db.select({ total: count() }).from(events).where(eq(events.active, true)),
    db
      .select({ national: count() })
      .from(events)
      .where(and(eq(events.active, true), eq(events.kind, 'national'))),
    getDraft(),
  ]);

  const taxonomy: Taxonomy = { sector: [], field: [], audience: [], use: [] };
  for (const term of terms) {
    taxonomy[term.group].push({
      key: term.key,
      label: lang === 'en' ? term.labelEn : term.labelAr,
    });
  }

  const defaultMonth = `${new Date().getUTCFullYear() + 1}-01-01`;
  const startMonth = draft?.startMonth ?? defaultMonth;
  const views = draft ? await listEventViews(draft, lang) : [];
  // The hero previews the visitor's own calendar; before any draft (or any pick), the national occasions.
  // A first visit has no design of its own yet, so the preview wears the Waves palette.
  const design = draft ? { ...newDraftDesign(lang), ...draft.design } : { ...newDraftDesign(lang), ...WAVES_PALETTE };
  const previewViews = views.length ? views : await listNationalEventViews(startMonth, lang, design.primary);
  const logoPath = draft ? ownLogoPath(draft.id, design.logoPath) : null;
  const snapshot = assembleSnapshot(design, startMonth, previewViews, logoPath ? logoUrlFor(logoPath) : null);

  const statsLine = t(lang, 'hilal.stats').replace('{total}', String(total)).replace('{national}', String(national));
  const marks: BandMark[] = previewViews.flatMap((v) =>
    v.occurrences.map((o) => ({ key: `${v.id}-${o.start}`, iso: o.start, color: v.color, estimated: o.status === 'estimated' })),
  );

  return (
    <>
      <section
        aria-labelledby="hero-title"
        className="relative -mt-8 overflow-hidden bg-night text-white md:-mt-12"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_0%,rgb(102_45_145/0.75),transparent_70%),radial-gradient(40%_60%_at_10%_100%,rgb(51_153_214/0.22),transparent_70%)] rtl:bg-[radial-gradient(60%_80%_at_15%_0%,rgb(102_45_145/0.75),transparent_70%),radial-gradient(40%_60%_at_90%_100%,rgb(51_153_214/0.22),transparent_70%)]"
        />
        <Container className="relative flex flex-col gap-12 pt-12 pb-10 md:gap-16 md:pt-20 md:pb-12">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
            <div className="flex flex-col items-start gap-7">
              <p data-testid="hero-eyebrow" className="flex items-center gap-2 text-[15px] font-medium text-moon">
                <svg viewBox="0 0 12 12" aria-hidden className="size-3.5">
                  <path d="M7.6 1.4a4.8 4.8 0 1 0 3 7.9A4 4 0 0 1 7.6 1.4Z" fill="currentColor" />
                </svg>
                {t(lang, 'plan.hero.eyebrow')}
              </p>
              <h1
                id="hero-title"
                className="max-w-[13ch] font-display text-[44px] leading-[1.25] font-extrabold text-white sm:text-[58px] lg:text-[72px] lg:leading-[1.2]"
              >
                {t(lang, 'plan.hero.title')}
              </h1>
              <div className="flex max-w-[34rem] flex-col gap-3">
                <p data-testid="hero-lead" className="text-[18px] leading-relaxed font-medium text-white md:text-[20px]">
                  {t(lang, 'plan.hero.subtitle')}
                </p>
                <p data-testid="hero-body" className="text-[15px] leading-[1.8] text-white/70 md:text-[17px]">
                  {t(lang, 'plan.hero.body')}
                </p>
              </div>
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
                <Link
                  href="#plan"
                  data-testid="hero-cta"
                  className={cx(
                    buttonClass('primary', 'md'),
                    'min-h-12 rounded-full bg-moon! px-7 text-base text-night! shadow-none hover:bg-white! focus-visible:outline-moon!',
                  )}
                >
                  {t(lang, 'plan.hero.cta')}
                </Link>
                <p className="tabular text-[13px] text-white/60">{statsLine}</p>
              </div>
            </div>
            <HeroPreview snapshot={snapshot} lang={lang} />
          </div>
          <figure className="m-0 flex flex-col gap-3">
            <YearBand
              lang={lang}
              startMonth={startMonth}
              marks={marks}
              tone="night"
              rise
              className="-mx-4 px-4 [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)] sm:mx-0 sm:px-0 sm:[mask-image:none]"
            />
            <figcaption className="max-w-2xl text-[13px] leading-relaxed text-white/60">
              {t(lang, 'hilal.band.caption')}
            </figcaption>
          </figure>
        </Container>
      </section>
      <Container className="flex flex-col gap-20 pt-14 md:gap-28 md:pt-20">
        <div id="plan" className="scroll-mt-20">
          <PlanBuilder
            key={lang}
            lang={lang}
            taxonomy={taxonomy}
            months={monthOptions(lang, startMonth)}
            initial={{
              selections: draft?.selections ?? emptySelections,
              startMonth,
              events: views,
            }}
          />
        </div>
        <HowItWorks lang={lang} />
      </Container>
    </>
  );
}
