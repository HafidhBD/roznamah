import { eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { downloads } from '@/db/schema';
import { annualLangOf, annualSnapshot } from '@/lib/annual';
import type { CalendarSnapshot } from '@/lib/snapshot-core';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** The snapshot frozen on a download row (never the live draft), or the annual calendar as the library has it now. */
export async function downloadSnapshot(downloadId: string): Promise<CalendarSnapshot | null> {
  const annual = annualLangOf(downloadId);
  if (annual) return annualSnapshot(annual);
  if (!UUID.test(downloadId)) return null;
  const [row] = await db.select({ snapshot: downloads.snapshot }).from(downloads).where(eq(downloads.id, downloadId));
  return row?.snapshot ?? null;
}
