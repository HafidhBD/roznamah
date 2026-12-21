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

  const statsLine = t(lang, 'proof.stats').replace('{total}', String(total)).replace('{national}', String(national));

  return (
    <Container className="flex flex-col gap-20 md:gap-28">
      <section className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-14">
        <div className="flex flex-col items-start gap-7">
          <p data-testid="hero-eyebrow" className="flex items-center gap-2.5 text-[15px] font-medium text-brand">
            <svg viewBox="0 0 20 20" aria-hidden className="size-4 text-accent">
              <circle cx="10" cy="10" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d="M10 1.5v17M1.5 10h17" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            {t(lang, 'plan.hero.eyebrow')}
          </p>
          <h1 className="max-w-[14ch] font-display text-[44px] leading-[1.08] font-bold tracking-[-0.01em] text-ink sm:text-[56px] lg:text-[68px] lg:leading-[1.04]">
            {t(lang, 'plan.hero.title')}
          </h1>
          <div className="flex max-w-[34rem] flex-col gap-3">
            <p data-testid="hero-lead" className="text-[18px] leading-relaxed font-medium text-ink md:text-[20px]">
              {t(lang, 'plan.hero.subtitle')}
            </p>
            <p data-testid="hero-body" className="text-[15px] leading-[1.8] text-muted md:text-[17px]">
              {t(lang, 'plan.hero.body')}
            </p>
          </div>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
            <Link href="#plan" data-testid="hero-cta" className={cx(buttonClass('primary', 'md'), 'min-h-12 px-7 text-base')}>
              {t(lang, 'plan.hero.cta')}
            </Link>
            <p className="tabular max-w-[26rem] text-[13px] leading-relaxed text-muted">{statsLine}</p>
          </div>
        </div>
        <HeroPreview snapshot={snapshot} lang={lang} />
      </section>
      <div id="plan" className="scroll-mt-24">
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
  );
}
