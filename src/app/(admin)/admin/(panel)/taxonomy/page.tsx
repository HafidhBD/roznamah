import { asc } from 'drizzle-orm';
import { db } from '@/db/client';
import { taxonomyTerms } from '@/db/schema';
import { requirePageAdmin } from '@/lib/auth';
import { t, type MessageKey } from '@/i18n/core';
import { TaxonomyHead, TaxonomyRow } from '@/components/admin/TaxonomyRow';
import { PageHeader } from '@/components/admin/PageHeader';

export const dynamic = 'force-dynamic';

const GROUPS = ['sector', 'field', 'audience', 'use'] as const;

export default async function TaxonomyPage() {
  await requirePageAdmin();
  const terms = await db.select().from(taxonomyTerms).orderBy(asc(taxonomyTerms.sort), asc(taxonomyTerms.id));
  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <PageHeader title={t('ar', 'admin.taxonomy.title')} hint={t('ar', 'admin.taxonomy.hint')} />
      {GROUPS.map((g) => (
        <section key={g} className="divide-y divide-line rounded-xl border border-line bg-surface">
          <h2 className="px-5 py-4 font-display text-lg font-semibold text-ink">
            {t('ar', `admin.taxonomy.group.${g}` as MessageKey)}
          </h2>
          <TaxonomyHead />
          {terms
            .filter((x) => x.group === g)
            .map((x) => (
              <TaxonomyRow
                key={x.id}
                term={{
                  id: x.id,
                  key: `${g}-${x.key}`,
                  labelAr: x.labelAr,
                  labelEn: x.labelEn,
                  sort: x.sort,
                  active: x.active,
                }}
              />
            ))}
        </section>
      ))}
    </div>
  );
}
