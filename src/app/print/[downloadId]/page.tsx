import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CalendarDocument } from '@/components/calendar-document/CalendarDocument';
import { docLangs } from '@/components/calendar-document/doc';
import { t } from '@/i18n/core';
import { decodePageFormat } from '@/lib/print-sizes';
import { renderSecretMatches } from '@/lib/render-secret';
import { downloadSnapshot } from './snapshot';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type SearchParams = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ downloadId: string }>; searchParams: Promise<SearchParams> };
const one = (v: string | string[] | undefined) => (typeof v === 'string' ? v : null);

/** The title becomes the PDF's own, which a reader shows over the file. */
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const allowed = renderSecretMatches(one((await searchParams).key));
  const snapshot = allowed ? await downloadSnapshot((await params).downloadId) : null;
  return {
    title: snapshot ? t(docLangs(snapshot.design.language).main, 'brand.name') : undefined,
    robots: { index: false, follow: false },
  };
}

/** GET /print/<downloadId>?format=<base64url PageFormat>&key=<RENDER_SECRET> — the PDF renderer's page. */
export default async function PrintPage({ params, searchParams }: Props) {
  const query = await searchParams;
  if (!renderSecretMatches(one(query.key))) notFound();
  const format = decodePageFormat(one(query.format));
  if (!format) notFound();
  const snapshot = await downloadSnapshot((await params).downloadId);
  if (!snapshot) notFound();
  const { main, dir } = docLangs(snapshot.design.language);
  return (
    <div lang={main} dir={dir}>
      <CalendarDocument data={snapshot} format={format} mode="print" />
    </div>
  );
}
