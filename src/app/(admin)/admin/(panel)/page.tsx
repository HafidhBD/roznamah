import Link from 'next/link';
import { requirePageAdmin } from '@/lib/auth';
import { t } from '@/i18n/core';
import { estimatedDates, needsDate, overviewCounts } from '@/lib/admin/overview';
import { Badge, buttonClass, Card } from '@/components/ui';
import { PageHeader } from '@/components/admin/PageHeader';

export const dynamic = 'force-dynamic';

function WorkList({
  title,
  empty,
  items,
  testId,
}: {
  title: string;
  empty: string;
  testId?: string;
  items: {
    key: string;
    title: string;
    when: string;
    tone: 'warning' | 'danger';
    badge: string;
    href: string;
    action: string;
    itemTestId?: string;
  }[];
}) {
  return (
    <Card data-testid={testId} className="flex flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
        <span className="tabular text-sm text-muted">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((e) => (
            <li
              key={e.key}
              data-testid={e.itemTestId}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3"
            >
              <span
                data-testid="work-title"
                className="min-w-0 basis-full font-medium break-words text-ink sm:basis-0 sm:flex-1"
              >
                {e.title}
              </span>
              <Badge tone={e.tone}>{e.badge}</Badge>
              <span dir="ltr" className="tabular text-sm text-muted">
                {e.when}
              </span>
              <Link href={e.href} className={buttonClass('secondary', 'sm')}>
                {e.action}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default async function OverviewPage() {
  await requirePageAdmin();
  const today = new Date().toISOString().slice(0, 10);
  const [counts, estimated, undated] = await Promise.all([overviewCounts(), estimatedDates(today), needsDate(today)]);
  const stats = [
    { id: 'events', label: t('ar', 'admin.overview.events'), value: counts.eventsTotal },
    { id: 'estimated', label: t('ar', 'admin.overview.estimated'), value: estimated.length },
    { id: 'leads-week', label: t('ar', 'admin.overview.leadsWeek'), value: counts.leadsWeek },
    { id: 'leads-total', label: t('ar', 'admin.overview.leadsTotal'), value: counts.leadsTotal },
  ];
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={t('ar', 'admin.overview.title')} />
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.id} className="flex flex-col gap-2 p-5">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd
              data-testid={`stat-${s.id}`}
              className="tabular font-display text-[32px] leading-none font-bold text-ink"
            >
              {s.value}
            </dd>
          </Card>
        ))}
      </dl>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <WorkList
          title={t('ar', 'admin.overview.estimated')}
          empty={t('ar', 'admin.overview.estimatedEmpty')}
          items={estimated.map((e) => ({
            key: `${e.eventId}-${e.start}`,
            title: e.titleAr,
            when: e.start,
            tone: 'warning',
            badge: t('ar', 'admin.occ.estimated'),
            href: `/admin/events/${e.eventId}?year=${e.year}#occurrences`,
            action: t('ar', 'admin.overview.confirm'),
          }))}
        />
        <WorkList
          testId="needs-date"
          title={t('ar', 'admin.overview.needsDate')}
          empty={t('ar', 'admin.overview.needsDateEmpty')}
          items={undated.map((e) => ({
            key: e.eventId,
            title: e.titleAr,
            when: String(e.year),
            tone: 'danger',
            badge: t('ar', 'admin.occ.none'),
            href: `/admin/events/${e.eventId}?year=${e.year}#occurrences`,
            action: t('ar', 'admin.overview.setDate'),
            itemTestId: 'needs-date-item',
          }))}
        />
      </div>
    </div>
  );
}
