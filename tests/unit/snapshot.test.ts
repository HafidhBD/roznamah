import { and, eq, gt, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { db, sql } from '@/db/client';
import { calendars, events } from '@/db/schema';
import { defaultDesign } from '@/lib/design';

let draftRoute: typeof import('@/app/api/draft/route');
let eventsRoute: typeof import('@/app/api/draft/events/route');
let buildSnapshot: typeof import('@/lib/snapshot').buildSnapshot;

const tokens: string[] = [];
beforeAll(async () => {
  draftRoute = await import('@/app/api/draft/route');
  eventsRoute = await import('@/app/api/draft/events/route');
  ({ buildSnapshot } = await import('@/lib/snapshot'));
});
afterAll(async () => {
  if (tokens.length) await db.delete(calendars).where(inArray(calendars.draftToken, tokens));
  await sql.end();
});

const cookie = (token?: string) => (token ? { cookie: `rz_draft=${token}` } : undefined);
const json = (method: string, url: string, token: string | undefined, body: unknown) =>
  new Request(`http://x${url}`, {
    method,
    headers: { 'content-type': 'application/json', ...cookie(token) },
    body: JSON.stringify(body),
  });

describe('snapshot', () => {
  it("freezes the months and occasions in Waves' design, whatever identity an older draft has stored", async () => {
    const res = await draftRoute.PATCH(
      json('PATCH', '/api/draft', undefined, { startMonth: '2027-01', design: { language: 'bi' } }),
    );
    expect(res.status).toBe(200);
    const token = res.cookies.get('rz_draft')!.value;
    tokens.push(token);
    const [draft] = await db.select().from(calendars).where(eq(calendars.draftToken, token));
    const stored = { ...draft.design, orgNameAr: 'شركة', logoPath: `${draft.id}/x.png`, template: 'official' as const };
    const [row] = await db.update(calendars).set({ design: stored }).where(eq(calendars.id, draft.id)).returning();

    // multi-day occasion + a custom one
    const [multi] = await db
      .select()
      .from(events)
      .where(and(eq(events.active, true), gt(events.durationDays, 1), eq(events.recurrence, 'hijri_fixed')))
      .limit(1);
    await eventsRoute.POST(json('POST', '/api/draft/events', token, { eventIds: [multi.id] }));
    await eventsRoute.POST(
      json('POST', '/api/draft/events', token, {
        custom: { titleAr: 'ذكرى التأسيس', titleEn: 'Founding day', date: '2027-05-10' },
      }),
    );

    const snap = await buildSnapshot(row.id);
    expect(snap.design).toEqual({ ...defaultDesign, language: 'bi' });
    expect(snap.logoDataUrl).toBeNull();
    expect(snap.startMonth).toBe('2027-01-01');
    expect(snap.months).toHaveLength(12);
    expect(snap.months.map((m) => `${m.year}-${m.month0}`)[0]).toBe('2027-0');
    for (const m of snap.months) {
      expect(m.weeks.length).toBeGreaterThanOrEqual(4);
      for (const w of m.weeks) expect(w).toHaveLength(7);
    }
    const may = snap.months[4];
    expect(may.events['2027-05-10'][0]).toMatchObject({
      titleAr: 'ذكرى التأسيس',
      titleEn: 'Founding day',
      kind: 'custom',
    });

    const days = snap.months
      .flatMap((m) => Object.entries(m.events))
      .filter(([, evs]) => evs.some((e) => e.eventId === multi.id));
    expect(days.length).toBeGreaterThanOrEqual(multi.durationDays);
    const ev = days[0][1].find((e) => e.eventId === multi.id)!;
    expect(ev.titleAr).toBe(multi.titleAr);
    expect(ev.titleEn).toBe(multi.titleEn);
    expect(ev.status).toBe('estimated');
  });
});
