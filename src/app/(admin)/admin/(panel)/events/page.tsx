import Link from 'next/link';
import { and, asc, eq, ilike, or, type SQL } from 'drizzle-orm';
import { db } from '@/db/client';
import { events } from '@/db/schema';
import { requirePageAdmin } from '@/lib/auth';
import { t, type MessageKey } from '@/i18n/core';
import { Badge, buttonClass, cx, inputBase } from '@/components/ui';
import { PageHeader, table } from '@/components/admin/PageHeader';

export const dynamic = 'force-dynamic';

const KINDS = ['national', 'religious', 'international', 'field', 'commercial'] as const;

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kind?: string; active?: string }>;
}) {
  await requirePageAdmin();
  const { q, kind, active } = await searchParams;
  const conds: SQL[] = [];
  if (q?.trim()) {
    const like = `%${q.trim().replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    conds.push(or(ilike(events.titleAr, like), ilike(events.titleEn, like), ilike(events.slug, like))!);
  }
  if (KINDS.includes(kind as (typeof KINDS)[number])) conds.push(eq(events.kind, kind as (typeof KINDS)[number]));
  if (active === '1') conds.push(eq(events.active, true));
  if (active === '0') conds.push(eq(events.active, false));
  const rows = await db
    .select()
    .from(events)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(asc(events.titleAr))
    .limit(500);

  const dateText = (e: (typeof rows)[number]) =>
    e.recurrence === 'gregorian_fixed'
      ? `${e.gDay}/${e.gMonth}`
      : e.recurrence === 'hijri_fixed'
        ? `${e.hDay}/${e.hMonth}`
        : '';
  const sel = cx(inputBase, 'min-w-40');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('ar', 'admin.events.title')}
        actions={
          <Link href="/admin/events/new" data-testid="event-new" className={buttonClass('primary', 'md')}>
            {t('ar', 'admin.events.new')}
          </Link>
        }
      />
      <form className="flex flex-wrap items-center gap-2" role="search">
        <input
          name="q"
          defaultValue={q ?? ''}
          placeholder={t('ar', 'admin.events.search')}
          aria-label={t('ar', 'admin.events.search')}
          className={cx(inputBase, 'min-w-48 flex-1')}
        />
        <select name="kind" defaultValue={kind ?? ''} aria-label={t('ar', 'admin.events.kind')} className={sel}>
          <option value="">{t('ar', 'admin.events.allKinds')}</option>
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {t('ar', `admin.kind.${k}` as MessageKey)}
            </option>
          ))}
        </select>
        <select name="active" defaultValue={active ?? ''} aria-label={t('ar', 'admin.events.status')} className={sel}>
          <option value="">{t('ar', 'admin.events.allStatus')}</option>
          <option value="1">{t('ar', 'admin.events.active')}</option>
          <option value="0">{t('ar', 'admin.events.inactive')}</option>
        </select>
        <button type="submit" className={buttonClass('secondary', 'md')}>
          {t('ar', 'admin.events.apply')}
        </button>
      </form>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-strong px-5 py-10 text-center text-muted">
          {t('ar', 'admin.events.empty')}
        </p>
      ) : (
        <div className={table.wrap}>
          <table className={cx(table.table, 'min-w-[720px]')} data-testid="events-table">
            <thead className={table.head}>
              <tr>
                {(['colTitle', 'colKind', 'colRecurrence', 'colDate', 'colStatus'] as const).map((k) => (
                  <th key={k} className={table.th}>
                    {t('ar', `admin.events.${k}`)}
                  </th>
                ))}
                <th className={table.th}>
                  <span className="sr-only">{t('ar', 'admin.events.edit')}</span>
                </th>
              </tr>
            </thead>
            <tbody className={table.body}>
              {rows.map((e) => (
                <tr key={e.id} className={table.row}>
                  <td className={cx(table.td, 'font-medium text-ink')}>
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden
                        className="size-2.5 shrink-0 rounded-full ring-1 ring-line"
                        style={{ background: e.color ?? 'var(--line-strong)' }}
                      />
                      {e.titleAr}
                    </span>
                  </td>
                  <td className={cx(table.td, 'text-muted')}>{t('ar', `admin.kind.${e.kind}` as MessageKey)}</td>
                  <td className={cx(table.td, 'text-muted')}>
                    {t('ar', `admin.recurrence.${e.recurrence}` as MessageKey)}
                  </td>
                  <td className={cx(table.td, 'tabular text-muted')} dir="ltr">
                    {dateText(e)}
                  </td>
                  <td className={table.td}>
                    <Badge testId="status-badge" tone={e.active ? 'success' : 'neutral'}>
                      {t('ar', e.active ? 'admin.events.active' : 'admin.events.inactive')}
                    </Badge>
                  </td>
                  <td className={cx(table.td, 'text-end')}>
                    <Link
                      href={`/admin/events/${e.id}`}
                      data-testid={`edit-${e.slug}`}
                      className={buttonClass('ghost', 'sm')}
                    >
                      {t('ar', 'admin.events.edit')}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
