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
import { ColorBar, Sheet, Slug } from '@/components/site/press';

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
  const logoUrl = logoPath ? logoUrlFor(logoPath) : null;
  const snapshot = assembleSnapshot(design, startMonth, previewViews, logoUrl);

  const stats = [
    { value: total, label: t(lang, 'plan.stat.occasions') },
    { value: national, label: t(lang, 'plan.stat.national') },
  ];

  return (
    <Container className="flex flex-col gap-16 md:gap-24">
      <section aria-labelledby="hero-title" className="flex flex-col gap-6 pt-3 sm:gap-8 sm:pt-4">
        <Sheet lay className="flex flex-col px-5 pt-6 pb-5 sm:px-10 sm:pt-8 sm:pb-6 lg:px-14">
          <div className="grid gap-3 border-b border-line pb-5 sm:gap-4 sm:pb-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:items-end lg:gap-14">
            <h1
              id="hero-title"
              className="font-display text-[40px] leading-[1.2] font-bold text-ink sm:text-5xl lg:text-[60px] lg:leading-[1.12]"
            >
              {t(lang, 'plan.hero.title')}
            </h1>
            <div className="flex flex-col gap-2.5 lg:pb-1.5">
              <p data-testid="hero-lead" className="text-[17px] leading-relaxed font-medium text-ink md:text-[19px]">
                {t(lang, 'plan.hero.subtitle')}
              </p>
              <p data-testid="hero-body" className="text-[15px] leading-[1.8] text-muted max-sm:hidden md:text-base">
                {t(lang, 'plan.hero.body')}
              </p>
            </div>
          </div>

          <div className="py-6 sm:py-7">
            <HeroPreview snapshot={snapshot} lang={lang} />
          </div>

          <div className="flex flex-col-reverse gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
            <p className="tabular flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[15px] text-muted">
              {stats.map((s, i) => (
                <span key={s.label} className="flex items-baseline gap-1.5">
                  {i > 0 && (
                    <span aria-hidden className="me-1.5 text-line-strong">
                      ·
                    </span>
                  )}
                  <span className="font-display font-bold text-ink">{s.value}</span>
                  {s.label}
                </span>
              ))}
            </p>
            <Link href="#plan" data-testid="hero-cta" className={cx(buttonClass('primary', 'lg'), 'max-sm:w-full')}>
              {t(lang, 'plan.hero.cta')}
              <svg viewBox="0 0 20 20" aria-hidden className="size-4">
                <path
                  d="M10 4v11m0 0-4.5-4.5M10 15l4.5-4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </Sheet>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1">
          <Slug>
            <span data-testid="hero-eyebrow" className="font-semibold text-ink">
              {t(lang, 'plan.hero.eyebrow')}
            </span>
            <span aria-hidden>·</span>
            <span>{t(lang, 'home.slug.spec')}</span>
          </Slug>
          <ColorBar />
        </div>
      </section>
      <div id="plan">
        <PlanBuilder
          key={lang}
          lang={lang}
          taxonomy={taxonomy}
          months={monthOptions(lang, startMonth)}
          design={design}
          sample={previewViews}
          logoUrl={logoUrl}
          initial={{
            selections: draft?.selections ?? emptySelections,
            startMonth,
            events: views,
          }}
        />
      </div>
      <HowItWorks lang={lang} />
    </Container>
  );
}
