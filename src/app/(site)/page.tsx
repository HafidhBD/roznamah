import { asc, eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { taxonomyTerms } from '@/db/schema';
import { PlanBuilder, type MonthOption, type Taxonomy } from '@/components/plan-builder/PlanBuilder';
import { toPreview } from '@/components/plan-builder/preview';
import { draftKey, getDraft, listEventViews } from '@/lib/draft';
import { HeroStage } from '@/components/home/HeroStage';
import { ClosingBand } from '@/components/home/ClosingBand';
import { getLang, t, type Lang } from '@/i18n';
import { annualReady } from '@/lib/annual';
import { DEFAULT_START_MONTH, startMonths } from '@/lib/edition';
import { recommend, type Selections } from '@/lib/recommend';

export const dynamic = 'force-dynamic';

const emptySelections: Selections = {
  sector: null,
  fields: [],
  audiences: [],
  uses: [],
};

function monthOptions(lang: Lang, current: string): MonthOption[] {
  const fmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  });
  return startMonths(new Date(), current).map((value) => ({
    value,
    label: fmt.format(new Date(`${value}T12:00:00Z`)),
  }));
}

export default async function Page() {
  const lang = await getLang();
  const [terms, draft] = await Promise.all([
    db.select().from(taxonomyTerms).where(eq(taxonomyTerms.active, true)).orderBy(asc(taxonomyTerms.sort)),
    getDraft(),
  ]);

  const taxonomy: Taxonomy = { sector: [], field: [], audience: [], use: [] };
  for (const term of terms) {
    taxonomy[term.group].push({
      key: term.key,
      label: lang === 'en' ? term.labelEn : term.labelAr,
    });
  }

  const startMonth = draft?.startMonth ?? DEFAULT_START_MONTH;
  const selections = draft?.selections ?? emptySelections;
  const [views, suggested, annual] = await Promise.all([
    draft ? listEventViews(draft, lang) : [],
    recommend(selections, startMonth),
    annualReady(lang),
  ]);

  return (
    <>
      <HeroStage
        labels={{
          title: t(lang, 'plan.hero.title'),
          cta: t(lang, 'plan.hero.cta'),
          open: t(lang, 'plan.hero.open'),
          logo: t(lang, 'plan.hero.logoAlt'),
          year: t(lang, 'plan.hero.yearAlt'),
        }}
        annual={
          annual
            ? { label: t(lang, 'plan.hero.annual'), note: t(lang, 'plan.hero.annualNote'), href: `/api/annual/${lang}` }
            : null
        }
      />
      <PlanBuilder
        key={draftKey(lang, draft)}
        lang={lang}
        taxonomy={taxonomy}
        months={monthOptions(lang, startMonth)}
        initial={{
          selections,
          startMonth,
          events: views,
          preview: toPreview(lang, selections, suggested),
        }}
      />
      <ClosingBand lang={lang} />
    </>
  );
}
