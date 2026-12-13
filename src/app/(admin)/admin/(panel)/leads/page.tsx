import Link from 'next/link';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { taxonomyTerms } from '@/db/schema';
import { requirePageAdmin } from '@/lib/auth';
import { t } from '@/i18n/core';
import { buttonClass, cx, inputClass } from '@/components/ui';
import { PageHeader, table } from '@/components/admin/PageHeader';
import { LEADS_PAGE_SIZE, LEAD_COLUMNS, listLeads } from '@/lib/admin/leads';

export const dynamic = 'force-dynamic';

type SP = { sector?: string; from?: string; to?: string; page?: string };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePageAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const filters = { sector: sp.sector || undefined, from: sp.from || undefined, to: sp.to || undefined };
  const [{ rows, total }, sectors] = await Promise.all([
    listLeads(filters, page),
    db
      .select()
      .from(taxonomyTerms)
      .where(and(eq(taxonomyTerms.group, 'sector')))
      .orderBy(asc(taxonomyTerms.sort)),
  ]);
  const pages = Math.max(1, Math.ceil(total / LEADS_PAGE_SIZE));
  const qs = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(filters)) if (v) q.set(k, v);
    if (p > 1) q.set('page', String(p));
    return `?${q}`;
  };
  const exportQs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][]).toString();
  const field = cx(inputClass, 'w-auto min-w-40');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('ar', 'admin.leads.title')}
        hint={`${t('ar', 'admin.leads.total')}: ${total}`}
        actions={
          <a
            href={`/api/admin/leads/export${exportQs ? `?${exportQs}` : ''}`}
            data-testid="leads-export"
            className={buttonClass('primary', 'md')}
          >
            {t('ar', 'admin.leads.export')}
          </a>
        }
      />
      <form className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          {t('ar', 'admin.leads.sector')}
          <select name="sector" defaultValue={sp.sector ?? ''} className={field}>
            <option value="">{t('ar', 'admin.leads.allSectors')}</option>
            {sectors.map((s) => (
              <option key={s.key} value={s.key}>
                {s.labelAr}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          {t('ar', 'admin.leads.from')}
          <input type="date" name="from" defaultValue={sp.from ?? ''} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          {t('ar', 'admin.leads.to')}
          <input type="date" name="to" defaultValue={sp.to ?? ''} className={field} />
        </label>
        <button type="submit" className={buttonClass('secondary', 'md')}>
          {t('ar', 'admin.leads.apply')}
        </button>
      </form>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-strong px-5 py-10 text-center text-muted">
          {t('ar', 'admin.leads.empty')}
        </p>
      ) : (
        <div className={table.wrap}>
          <table className={cx(table.table, 'min-w-[960px]')} data-testid="leads-table">
            <thead className={table.head}>
              <tr>
                {LEAD_COLUMNS.map(([key, msg]) => (
                  <th key={key} className={table.th}>
                    {t('ar', msg)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={table.body}>
              {rows.map((r) => (
                <tr key={r.id} className={table.row}>
                  {LEAD_COLUMNS.map(([key]) => (
                    <td
                      key={key}
                      className={cx(
                        table.td,
                        key === 'org' ? 'font-medium text-ink' : 'text-muted',
                        key === 'date' && 'tabular',
                      )}
                      dir={key === 'email' || key === 'phone' || key === 'date' ? 'ltr' : undefined}
                    >
                      {r[key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <nav
        className="flex flex-wrap items-center justify-between gap-3 text-sm"
        aria-label={t('ar', 'admin.leads.page')}
      >
        <span className="tabular text-muted">
          {t('ar', 'admin.leads.page')} {page}/{pages}
        </span>
        <span className="flex gap-2">
          {page > 1 && (
            <Link href={qs(page - 1)} className={buttonClass('secondary', 'sm')}>
              {t('ar', 'admin.leads.prev')}
            </Link>
          )}
          {page < pages && (
            <Link href={qs(page + 1)} data-testid="leads-next" className={buttonClass('secondary', 'sm')}>
              {t('ar', 'admin.leads.next')}
            </Link>
          )}
        </span>
      </nav>
    </div>
  );
}
