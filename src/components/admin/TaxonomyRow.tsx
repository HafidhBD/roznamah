'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { t } from '@/i18n/core';
import { Button, cx, inputClass } from '@/components/ui';

export type TermValues = { id: number; key: string; labelAr: string; labelEn: string; sort: number; active: boolean };

const box = cx(inputClass, 'text-[15px]');
const cap = 'text-xs text-muted md:sr-only';

/** Column layout shared by the rows and the header above them. */
export const termGrid = 'md:grid-cols-[1fr_1fr_5.5rem_6.5rem_minmax(7rem,auto)]';

/** Column names above the rows, from md up (below md each field carries its own label). */
export function TaxonomyHead() {
  return (
    <div data-testid="taxonomy-head" className={cx('hidden gap-3 px-5 py-2 text-[13px] text-muted md:grid', termGrid)}>
      <span>{t('ar', 'admin.taxonomy.labelAr')}</span>
      <span>{t('ar', 'admin.taxonomy.labelEn')}</span>
      <span>{t('ar', 'admin.taxonomy.sort')}</span>
      <span>{t('ar', 'admin.taxonomy.status')}</span>
      <span className="sr-only">{t('ar', 'admin.taxonomy.save')}</span>
    </div>
  );
}

export function TaxonomyRow({ term }: { term: TermValues }) {
  const router = useRouter();
  const [saved, setSaved] = useState<'ok' | 'error' | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const res = await fetch(`/api/admin/taxonomy/${term.id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        labelAr: f.get('labelAr'),
        labelEn: f.get('labelEn'),
        sort: Number(f.get('sort')),
        active: f.get('active') === 'on',
      }),
    });
    setSaved(res.ok ? 'ok' : 'error');
    if (res.ok) router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      data-testid={`term-${term.key}`}
      className={cx('grid items-end gap-3 px-5 py-3 md:items-center', termGrid)}
    >
      <label className="flex flex-col gap-1">
        <span className={cap}>{t('ar', 'admin.taxonomy.labelAr')}</span>
        <input name="labelAr" defaultValue={term.labelAr} required maxLength={100} className={box} />
      </label>
      <label className="flex flex-col gap-1">
        <span className={cap}>{t('ar', 'admin.taxonomy.labelEn')}</span>
        <input name="labelEn" defaultValue={term.labelEn} required maxLength={100} dir="ltr" className={box} />
      </label>
      <label className="flex flex-col gap-1">
        <span className={cap}>{t('ar', 'admin.taxonomy.sort')}</span>
        <input name="sort" type="number" min={0} defaultValue={term.sort} className={box} />
      </label>
      <label className="flex items-center gap-2 text-sm text-ink">
        <input name="active" type="checkbox" defaultChecked={term.active} className="size-4 accent-brand" />
        {t('ar', 'admin.taxonomy.active')}
      </label>
      <div className="flex items-center gap-2">
        <Button type="submit" variant="secondary" size="sm">
          {t('ar', 'admin.taxonomy.save')}
        </Button>
        {saved === 'ok' && (
          <span role="status" className="text-sm font-medium text-success">
            {t('ar', 'admin.taxonomy.saved')}
          </span>
        )}
        {saved === 'error' && (
          <span role="alert" className="text-sm font-medium text-danger">
            {t('ar', 'admin.form.error')}
          </span>
        )}
      </div>
    </form>
  );
}
