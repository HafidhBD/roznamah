import { requirePageAdmin, signOut } from '@/lib/auth';
import { t, type MessageKey } from '@/i18n/core';
import { buttonClass } from '@/components/ui';
import { AdminBrand } from '@/components/admin/AdminBrand';
import { AdminNav, type AdminNavItem } from '@/components/admin/AdminNav';

const NAV: { href: string; key: MessageKey; short?: MessageKey; id: AdminNavItem['id'] }[] = [
  { href: '/admin', key: 'admin.nav.overview', id: 'overview' },
  { href: '/admin/events', key: 'admin.nav.events', id: 'events' },
  { href: '/admin/taxonomy', key: 'admin.nav.taxonomy', id: 'taxonomy' },
  { href: '/admin/leads', key: 'admin.nav.leads', short: 'admin.nav.leadsShort', id: 'leads' },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageAdmin();
  const items = NAV.map((n) => ({
    href: n.href,
    id: n.id,
    label: t('ar', n.key),
    short: n.short && t('ar', n.short),
  }));
  const signOutForm = (
    <form
      action={async () => {
        'use server';
        await signOut({ redirectTo: '/admin/sign-in' });
      }}
    >
      <button type="submit" className={buttonClass('ghost', 'sm')}>
        {t('ar', 'admin.signOut')}
      </button>
    </form>
  );

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="border-b border-line bg-bg-subtle md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-e md:border-b-0">
        <div className="flex items-center justify-between gap-3 px-6 py-4 md:py-6">
          <AdminBrand />
          <div className="md:hidden">{signOutForm}</div>
        </div>
        <AdminNav items={items} label={t('ar', 'admin.nav.label')} />
        <div className="mt-auto hidden flex-col gap-2 border-t border-line px-6 py-4 md:flex">
          <p className="truncate text-xs text-muted" dir="ltr" title={session.user.email ?? undefined}>
            {session.user.email}
          </p>
          <div className="-ms-3">{signOutForm}</div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 md:px-10 md:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
