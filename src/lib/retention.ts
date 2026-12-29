/** The deletions the privacy page promises. Contact details stay until their owner asks (leads are never touched). */
import { readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { and, eq, inArray, isNull, lt } from 'drizzle-orm';
import { db } from '@/db/client';
import { calendars, downloads, leads, sessions, verificationTokens } from '@/db/schema';
import { filesDir } from '@/lib/downloads';
import { uploadDir } from '@/lib/logo';

const DAY = 24 * 60 * 60 * 1000;
export const FILES_KEPT_DAYS = 30;
export const DRAFTS_KEPT_DAYS = 90;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Deletes rendered files after 30 days, abandoned drafts (no download requested) after 90, and expired sign-ins. */
export async function applyRetention(now = Date.now()): Promise<{ files: number; drafts: number }> {
  const names = (await readdir(filesDir()).catch(() => [] as string[])).filter((n) => UUID.test(n));
  let files = 0;
  if (names.length) {
    const old = await db
      .select({ id: downloads.id })
      .from(downloads)
      .where(and(inArray(downloads.id, names), lt(downloads.createdAt, new Date(now - FILES_KEPT_DAYS * DAY))));
    for (const { id } of old) {
      await rm(path.join(filesDir(), id), { recursive: true, force: true });
      files++;
    }
  }

  const abandoned = await db
    .select({ id: calendars.id })
    .from(calendars)
    .leftJoin(leads, eq(leads.calendarId, calendars.id))
    .where(and(isNull(leads.id), lt(calendars.updatedAt, new Date(now - DRAFTS_KEPT_DAYS * DAY))))
    .limit(5_000);
  let drafts = 0;
  for (const { id } of abandoned) {
    // Checked again in the delete: the visitor may have come back since.
    const gone = await db
      .delete(calendars)
      .where(and(eq(calendars.id, id), lt(calendars.updatedAt, new Date(now - DRAFTS_KEPT_DAYS * DAY))))
      .returning({ id: calendars.id });
    if (!gone.length) continue;
    await rm(path.join(uploadDir(), id), { recursive: true, force: true });
    drafts++;
  }

  await db.delete(verificationTokens).where(lt(verificationTokens.expires, new Date(now)));
  await db.delete(sessions).where(lt(sessions.expires, new Date(now)));
  return { files, drafts };
}
