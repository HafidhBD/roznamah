import { eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { calendars } from '@/db/schema';
import { houseDesign } from '@/lib/design';
import { listEventViews } from '@/lib/draft';
import { assembleSnapshot, type CalendarSnapshot } from '@/lib/snapshot-core';

export type { CalendarSnapshot, SnapshotEvent, SnapshotMonth } from '@/lib/snapshot-core';

/** Freezes a calendar (design, 12-month grid, events) for rendering. */
export async function buildSnapshot(calendarId: string): Promise<CalendarSnapshot> {
  const [row] = await db.select().from(calendars).where(eq(calendars.id, calendarId));
  if (!row) throw new Error(`calendar ${calendarId} not found`);
  const views = await listEventViews(row, 'ar');
  return assembleSnapshot(houseDesign(row.design), row.startMonth, views, null);
}
