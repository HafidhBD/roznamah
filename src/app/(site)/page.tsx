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
import { HomeGift } from '@/components/home/HomeGift';
import Link from 'next/link';
import { getLang, t, type Lang } from '@/i18n';
import type { Selections } from '@/lib/recommend';
import { buttonClass, Container } from '@/components/ui';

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

  const stats = [
    { value: total, label: t(lang, 'plan.stat.occasions') },
    { value: national, label: t(lang, 'plan.stat.national') },
  ];

  return (
    <Container className="flex flex-col gap-16 md:gap-24">
      <section className="grid items-center gap-10 pt-2 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:pt-6">
        <div className="flex flex-col items-start gap-6">
          <p data-testid="hero-eyebrow" className="-mb-2 text-[15px] font-semibold text-brand md:text-base">
            {t(lang, 'plan.hero.eyebrow')}
          </p>
          <h1 className="max-w-[20ch] font-display text-balance text-[40px] leading-[1.15] font-bold text-ink md:text-5xl lg:text-[56px] lg:leading-[1.1]">
            {t(lang, 'plan.hero.title')}
          </h1>
          <div className="flex max-w-xl flex-col gap-3">
            <p data-testid="hero-lead" className="text-[17px] leading-relaxed font-medium text-ink md:text-[19px]">
              {t(lang, 'plan.hero.subtitle')}
            </p>
            <p data-testid="hero-body" className="text-[15px] leading-relaxed text-muted md:text-[17px]">
              {t(lang, 'plan.hero.body')}
            </p>
          </div>
          <p className="tabular flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[15px] text-muted">
            {stats.map((s, i) => (
              <span key={s.label} className="flex items-baseline gap-1.5">
                {i > 0 && (
                  <span aria-hidden className="me-1.5 text-line-strong">
                    ·
                  </span>
                )}
                <span className="font-semibold text-ink">{s.value}</span>
                {s.label}
              </span>
            ))}
          </p>
          <Link href="#plan" data-testid="hero-cta" className={buttonClass('primary', 'md')}>
            {t(lang, 'plan.hero.cta')}
          </Link>
        </div>
        <HeroPreview snapshot={snapshot} lang={lang} />
      </section>
      <div id="plan">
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
      <HomeGift lang={lang} year={Number(defaultMonth.slice(0, 4))} />
    </Container>
  );
}
