import { and, eq, inArray, or } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/db/client';
import { calendarEvents, calendars, events } from '@/db/schema';
import { HEX_COLOR } from '@/lib/design';
import { draftFromRequest, inSpan, langFromRequest, listEventViews, withDraftCookie } from '@/lib/draft';

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s));

/** More than any real year holds; keeps one calendar from growing without end. */
const MAX_OCCASIONS = 500;

/** A whole year of suggestions is added in one request. */
const MAX_AT_ONCE = 300;

/** Occasion changes are calendar edits (a download request after one must not reuse an older file). */
const touch = (calendarId: string) =>
  db.update(calendars).set({ updatedAt: new Date() }).where(eq(calendars.id, calendarId));

const bodySchema = z.union([
  z.object({ eventIds: z.array(z.uuid()).min(1).max(MAX_AT_ONCE) }).strict(),
  z
    .object({
      custom: z
        .object({
          titleAr: z.string().trim().min(1).max(120),
          titleEn: z.string().trim().max(120).optional(),
          date: isoDate,
          color: z.string().regex(HEX_COLOR).optional(),
        })
        .strict(),
    })
    .strict(),
]);

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_body', issues: parsed.error.issues }, { status: 400 });
  }
  const draft = (await draftFromRequest(req, true))!;
  const body = parsed.data;

  const adding = 'eventIds' in body ? body.eventIds.length : 1;
  if ((await db.$count(calendarEvents, eq(calendarEvents.calendarId, draft.calendar.id))) + adding > MAX_OCCASIONS) {
    return NextResponse.json({ error: 'too_many' }, { status: 400 });
  }

  if ('eventIds' in body) {
    const ids = [...new Set(body.eventIds)];
    const found = await db
      .select({ id: events.id })
      .from(events)
      .where(and(inArray(events.id, ids), eq(events.active, true)));
    if (found.length !== ids.length) {
      return NextResponse.json({ error: 'unknown_event' }, { status: 400 });
    }
    await db
      .insert(calendarEvents)
      .values(ids.map((eventId) => ({ calendarId: draft.calendar.id, eventId })))
      .onConflictDoNothing();
  } else {
    const c = body.custom;
    if (!inSpan(draft.calendar, c.date)) {
      return NextResponse.json({ error: 'date_outside_span' }, { status: 400 });
    }
    await db.insert(calendarEvents).values({
      calendarId: draft.calendar.id,
      customTitleAr: c.titleAr,
      customTitleEn: c.titleEn || null,
      customDate: c.date,
      customColor: c.color ?? null,
    });
  }
  await touch(draft.calendar.id);
  const views = await listEventViews(draft.calendar, langFromRequest(req));
  return withDraftCookie(NextResponse.json({ events: views }), draft);
}

const changeSchema = z
  .object({ add: z.array(z.uuid()).max(MAX_AT_ONCE), remove: z.array(z.uuid()).max(MAX_OCCASIONS) })
  .strict();

/**
 * PATCH /api/draft/events — adds catalogue occasions and removes draft ones together. `remove` takes event ids
 * or row ids. An occasion withdrawn from the catalogue meanwhile is left out rather than failing the rest.
 */
export async function PATCH(req: Request) {
  const parsed = changeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const draft = (await draftFromRequest(req, true))!;
  const calendarId = draft.calendar.id;
  const { add, remove } = parsed.data;

  const failed = await db.transaction(async (tx) => {
    if (remove.length) {
      await tx
        .delete(calendarEvents)
        .where(
          and(
            eq(calendarEvents.calendarId, calendarId),
            or(inArray(calendarEvents.id, remove), inArray(calendarEvents.eventId, remove)),
          ),
        );
    }
    if (add.length) {
      if ((await tx.$count(calendarEvents, eq(calendarEvents.calendarId, calendarId))) + add.length > MAX_OCCASIONS) {
        return true;
      }
      const found = await tx
        .select({ id: events.id })
        .from(events)
        .where(and(inArray(events.id, add), eq(events.active, true)));
      if (found.length) {
        await tx
          .insert(calendarEvents)
          .values(found.map(({ id }) => ({ calendarId, eventId: id })))
          .onConflictDoNothing();
      }
    }
    await tx.update(calendars).set({ updatedAt: new Date() }).where(eq(calendars.id, calendarId));
    return false;
  });
  if (failed) return NextResponse.json({ error: 'too_many' }, { status: 400 });
  const views = await listEventViews(draft.calendar, langFromRequest(req));
  return withDraftCookie(NextResponse.json({ events: views }), draft);
}

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id || !z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: 'invalid_id' }, { status: 400 });
  }
  const draft = await draftFromRequest(req, false);
  if (!draft) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const deleted = await db
    .delete(calendarEvents)
    .where(and(eq(calendarEvents.id, id), eq(calendarEvents.calendarId, draft.calendar.id)))
    .returning({ id: calendarEvents.id });
  if (!deleted.length) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  await touch(draft.calendar.id);
  return NextResponse.json({ ok: true });
}
