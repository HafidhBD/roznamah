import { asc, eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { taxonomyTerms } from '@/db/schema';
import { PlanBuilder, type MonthOption, type Taxonomy } from '@/components/plan-builder/PlanBuilder';
import { draftKey, getDraft, listEventViews } from '@/lib/draft';
import { HeroStage } from '@/components/home/HeroStage';
import { HowItWorks } from '@/components/home/HowItWorks';
import { getLang, t, type Lang } from '@/i18n';
import type { Selections } from '@/lib/recommend';
import { Container } from '@/components/ui';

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

  const defaultMonth = `${new Date().getUTCFullYear() + 1}-01-01`;
  const startMonth = draft?.startMonth ?? defaultMonth;
  const views = draft ? await listEventViews(draft, lang) : [];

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
      />
      <Container id="plan" className="py-16 md:py-24">
        <PlanBuilder
          key={draftKey(lang, draft)}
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
