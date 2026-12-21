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
import { buttonClass, Container, cx, focusRing } from '@/components/ui';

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
    <>
      <section aria-labelledby="hero-title" className="rz-band relative overflow-hidden">
        <Container className="grid items-center gap-12 pt-12 pb-14 md:pt-16 lg:min-h-[calc(80vh-4rem)] lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:py-16">
          <div className="relative z-10 flex flex-col items-start gap-8">
            <h1
              id="hero-title"
              className="rz-enter-clip max-w-[12ch] font-display text-[56px] leading-[1.05] font-black text-white md:text-[72px] lg:text-[88px]"
            >
              {t(lang, 'plan.hero.title')}
            </h1>
            <div className="rz-enter-rise flex max-w-xl flex-col gap-3 [animation-delay:80ms]">
              <p data-testid="hero-lead" className="text-[19px] leading-relaxed font-medium text-white md:text-[22px]">
                {t(lang, 'plan.hero.subtitle')}
              </p>
              <p data-testid="hero-body" className="text-base leading-[1.8] text-on-brand-muted md:text-[17px]">
                {t(lang, 'plan.hero.body')}
              </p>
            </div>
            <p className="rz-enter-rise flex flex-wrap gap-x-10 gap-y-4 [animation-delay:160ms]">
              {stats.map((s) => (
                <span key={s.label} className="flex items-baseline gap-2.5">
                  <span className="tabular font-display text-[40px] leading-none font-extrabold text-white md:text-5xl">
                    {s.value}
                  </span>
                  <span className="font-label text-sm font-medium text-on-brand-muted">{s.label}</span>
                </span>
              ))}
            </p>
            <div className="rz-enter-rise flex flex-wrap items-center gap-x-6 gap-y-4 [animation-delay:240ms]">
              <Link href="#plan" data-testid="hero-cta" className={buttonClass('inverse', 'lg')}>
                {t(lang, 'plan.hero.cta')}
              </Link>
              <Link
                href="/calendar"
                className={cx(
                  'rounded-tag font-label text-[15px] font-medium text-white underline decoration-white/40 underline-offset-[6px] transition-colors duration-150 hover:decoration-white',
                  focusRing,
                )}
              >
                {t(lang, 'plan.hero.secondary')}
              </Link>
            </div>
          </div>
          <HeroPreview snapshot={snapshot} lang={lang} />
        </Container>
        <Container className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-brand-rule py-4 font-label text-sm text-on-brand-muted">
            <p data-testid="hero-eyebrow">{t(lang, 'plan.hero.eyebrow')}</p>
            <p>{t(lang, 'brand.tagline')}</p>
          </div>
        </Container>
      </section>
      <Container id="plan" className="py-16 md:py-24">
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
      </Container>
      <HowItWorks lang={lang} />
    </>
  );
}
