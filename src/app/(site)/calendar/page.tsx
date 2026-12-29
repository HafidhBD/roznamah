import { DEFAULT_START_MONTH } from '@/lib/edition';
import type { Metadata } from 'next';
import { CalendarApp } from '@/components/calendar/CalendarApp';
import { draftKey, getDraft, listEventViews } from '@/lib/draft';
import { defaultDesign } from '@/lib/design';
import { getLang, t } from '@/i18n';
import type { Selections } from '@/lib/recommend';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: t(await getLang(), 'nav.calendar') };
}

const emptySelections: Selections = {
  sector: null,
  fields: [],
  audiences: [],
  uses: [],
};

export default async function Page() {
  const lang = await getLang();
  const draft = await getDraft();
  const now = new Date();
  const startMonth = draft?.startMonth ?? DEFAULT_START_MONTH;
  const design = draft?.design ?? defaultDesign;
  const events = draft ? await listEventViews(draft, lang) : [];

  return (
    <>
      <CalendarApp
        key={draftKey(lang, draft)}
        lang={lang}
        startMonth={startMonth}
        weekStart={design.weekStart}
        primary={design.primary}
        today={now.toISOString().slice(0, 10)}
        selections={draft?.selections ?? emptySelections}
        initialEvents={events}
      />
    </>
  );
}
