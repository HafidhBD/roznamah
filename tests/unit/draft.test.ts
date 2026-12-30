import { eq, inArray } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import { db, sql } from '@/db/client';
import { calendars, events } from '@/db/schema';
import { DELETE as delEvent, PATCH as changeEvents, POST as postEvent } from '@/app/api/draft/events/route';
import { GET, PATCH } from '@/app/api/draft/route';
import { listNationalEventViews, resolveDraft } from '@/lib/draft';

const tokens: string[] = [];
afterAll(async () => {
  if (tokens.length) await db.delete(calendars).where(inArray(calendars.draftToken, tokens));
  await sql.end();
});

const req = (method: string, path: string, token?: string, body?: unknown, extra = '') =>
  new Request(`http://x${path}`, {
    method,
    headers: { cookie: [token && `rz_draft=${token}`, extra].filter(Boolean).join('; ') },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

async function fresh() {
  const res = await GET(req('GET', '/api/draft'));
  const sc = res.cookies.get('rz_draft')!;
  tokens.push(sc.value);
  return { res, token: sc.value, json: await res.json() };
}
const someEvents = async (n: number) => (await db.select({ id: events.id }).from(events).where(eq(events.active, true)).limit(n)).map((e) => e.id);

describe('draft API', () => {
  it('sets an httpOnly 90-day cookie when none is sent', async () => {
    const { res, json } = await fresh();
    const header = res.headers.get('set-cookie')!;
    expect(header).toMatch(/rz_draft=/);
    expect(header).toMatch(/HttpOnly/i);
    expect(header).toMatch(/Max-Age=7776000/i);
    expect(header).toMatch(/SameSite=lax/i);
    expect(json.calendar.startMonth).toMatch(/^\d{4}-01-01$/);
    expect(json.calendar.design.primary).toBe('#662d91');
    expect(json.events).toEqual([]);
  });

  it("a new draft's design language follows the visitor's UI language (rz_lang); existing drafts keep theirs", async () => {
    const create = async (lang?: string) => {
      const res = await GET(req('GET', '/api/draft', undefined, undefined, lang ? `rz_lang=${lang}` : ''));
      tokens.push(res.cookies.get('rz_draft')!.value);
      return { token: res.cookies.get('rz_draft')!.value, json: await res.json() };
    };
    const en = await create('en');
    expect(en.json.calendar.design.language).toBe('en');
    expect((await create('ar')).json.calendar.design.language).toBe('ar');
    expect((await create()).json.calendar.design.language).toBe('ar');
    expect((await create('fr')).json.calendar.design.language).toBe('ar');
    // Switching the UI to Arabic later does not touch the existing English draft.
    const again = await (await GET(req('GET', '/api/draft', en.token, undefined, 'rz_lang=ar'))).json();
    expect(again.calendar.design.language).toBe('en');
  });

  it('does not re-set the cookie for a valid token', async () => {
    const { token } = await fresh();
    const res = await GET(req('GET', '/api/draft', token));
    expect(res.headers.get('set-cookie')).toBeNull();
  });

  it('isolates drafts between cookies', async () => {
    const a = await fresh();
    const b = await fresh();
    expect(a.token).not.toBe(b.token);
    const [id] = await someEvents(1);
    expect((await postEvent(req('POST', '/api/draft/events', a.token, { eventIds: [id] }))).status).toBe(200);
    const ja = await (await GET(req('GET', '/api/draft', a.token))).json();
    const jb = await (await GET(req('GET', '/api/draft', b.token))).json();
    expect(ja.events).toHaveLength(1);
    expect(jb.events).toHaveLength(0);
  });

  it('forged cookie creates a new empty draft and never adopts the token', async () => {
    const a = await fresh();
    const [id] = await someEvents(1);
    await postEvent(req('POST', '/api/draft/events', a.token, { eventIds: [id] }));
    const res = await GET(req('GET', '/api/draft', 'forged-token-value'));
    const issued = res.cookies.get('rz_draft')!.value;
    tokens.push(issued);
    expect(issued).not.toBe('forged-token-value');
    expect(issued).not.toBe(a.token);
    expect((await res.json()).events).toEqual([]);
    expect(await resolveDraft('forged-token-value', { create: false })).toBeNull();
  });

  it('malformed cookies are treated as missing, not a 500', async () => {
    const res = await GET(req('GET', '/api/draft', '%E0%A4%A'));
    expect(res.status).toBe(200);
    tokens.push(res.cookies.get('rz_draft')!.value);
    expect(res.headers.get('set-cookie')).toMatch(/rz_draft=/);
    const { token } = await fresh();
    const [id] = await someEvents(1);
    await postEvent(req('POST', '/api/draft/events', token, { eventIds: [id] }));
    const lang = await GET(req('GET', '/api/draft', token, undefined, 'rz_lang=%E0%A4%A'));
    expect(lang.status).toBe(200);
    const ev = (await lang.json()).events[0];
    const [row] = await db.select().from(events).where(eq(events.id, id));
    expect(ev.title).toBe(row.titleAr);
  });

  it('rejects an invalid design color and leaves the design unchanged', async () => {
    const { token } = await fresh();
    const bad = await PATCH(req('PATCH', '/api/draft', token, { design: { primary: 'red' } }));
    expect(bad.status).toBe(400);
    const j = await (await GET(req('GET', '/api/draft', token))).json();
    expect(j.calendar.design.primary).toBe('#662d91');
  });

  it('merges a partial design, normalizes startMonth and validates selections', async () => {
    const { token } = await fresh();
    const ok = await PATCH(
      req('PATCH', '/api/draft', token, { startMonth: '2027-03-17', design: { primary: '#112233', title: 'x'.repeat(120) } }),
    );
    expect(ok.status).toBe(200);
    const j = await ok.json();
    expect(j.calendar.startMonth).toBe('2027-03-01');
    expect(j.calendar.design.primary).toBe('#112233');
    expect(j.calendar.design.secondary).toBe('#d8a54f');
    expect((await PATCH(req('PATCH', '/api/draft', token, { startMonth: '1999-12-01' }))).status).toBe(400);
    expect((await PATCH(req('PATCH', '/api/draft', token, { startMonth: '2101-01' }))).status).toBe(400);
    expect((await PATCH(req('PATCH', '/api/draft', token, { design: { title: 'x'.repeat(121) } }))).status).toBe(400);
    expect((await PATCH(req('PATCH', '/api/draft', token, { design: { bogus: 1 } }))).status).toBe(400);
    expect((await PATCH(req('PATCH', '/api/draft', token, { selections: { sector: 1 } }))).status).toBe(400);
    const sel = { sector: 'tech', fields: ['a'], audiences: [], uses: [] };
    const s = await (await PATCH(req('PATCH', '/api/draft', token, { selections: sel }))).json();
    expect(s.calendar.selections).toEqual(sel);
  });

  it('rejects a custom event outside the span and accepts one inside', async () => {
    const { token, json } = await fresh();
    const year = json.calendar.startMonth.slice(0, 4);
    const outside = await postEvent(
      req('POST', '/api/draft/events', token, { custom: { titleAr: 'حدث', date: `${Number(year) + 2}-01-01` } }),
    );
    expect(outside.status).toBe(400);
    const inside = await postEvent(
      req('POST', '/api/draft/events', token, { custom: { titleAr: 'حدث', date: `${year}-05-10` } }, 'rz_lang=en'),
    );
    expect(inside.status).toBe(200);
    const ev = (await inside.json()).events[0];
    expect(ev).toMatchObject({ custom: true, kind: 'custom', icon: '★', color: '#662d91', title: 'حدث', eventId: null });
    expect(ev.occurrences[0]).toMatchObject({ start: `${year}-05-10`, status: 'confirmed' });
  });

  it('custom event outside the current span stays but has no occurrences', async () => {
    const { token } = await fresh();
    await PATCH(req('PATCH', '/api/draft', token, { startMonth: '2027-01' }));
    const add = await postEvent(req('POST', '/api/draft/events', token, { custom: { titleAr: 'حدث', date: '2027-05-10' } }));
    expect((await add.json()).events[0].occurrences).toHaveLength(1);
    await PATCH(req('PATCH', '/api/draft', token, { startMonth: '2028-01' }));
    const j = await (await GET(req('GET', '/api/draft', token))).json();
    expect(j.events).toHaveLength(1);
    expect(j.events[0].occurrences).toEqual([]);
    await PATCH(req('PATCH', '/api/draft', token, { startMonth: '2027-01' }));
    expect((await (await GET(req('GET', '/api/draft', token))).json()).events[0].occurrences).toHaveLength(1);
  });

  it('adding the same eventId twice is idempotent; unknown ids give 400', async () => {
    const { token } = await fresh();
    const [id] = await someEvents(1);
    await postEvent(req('POST', '/api/draft/events', token, { eventIds: [id] }));
    const r = await postEvent(req('POST', '/api/draft/events', token, { eventIds: [id, id] }));
    expect(r.status).toBe(200);
    expect((await r.json()).events).toHaveLength(1);
    const unknown = await postEvent(
      req('POST', '/api/draft/events', token, { eventIds: [id, '00000000-0000-4000-8000-000000000000'] }),
    );
    expect(unknown.status).toBe(400);
  });

  it('cookie B cannot delete a row of calendar A; A can', async () => {
    const a = await fresh();
    const b = await fresh();
    const [id] = await someEvents(1);
    const added = await (await postEvent(req('POST', '/api/draft/events', a.token, { eventIds: [id] }))).json();
    const rowId = added.events[0].id;
    expect((await delEvent(req('DELETE', `/api/draft/events?id=${rowId}`, b.token))).status).toBe(404);
    expect((await delEvent(req('DELETE', `/api/draft/events?id=${rowId}`))).status).toBe(404);
    expect((await (await GET(req('GET', '/api/draft', a.token))).json()).events).toHaveLength(1);
    expect((await delEvent(req('DELETE', `/api/draft/events?id=${rowId}`, a.token))).status).toBe(200);
    expect((await (await GET(req('GET', '/api/draft', a.token))).json()).events).toHaveLength(0);
  });
});

describe('PATCH /api/draft/events', () => {
  const change = (token: string, body: unknown) => changeEvents(req('PATCH', '/api/draft/events', token, body));

  it('adds and removes in one save, by event id or row id, and leaves out what the catalogue no longer has', async () => {
    const { token } = await fresh();
    const [a, b, c] = await someEvents(3);
    const first = await change(token, { add: [a, b, crypto.randomUUID()], remove: [] });
    expect(first.status).toBe(200);
    const { events: rows } = await first.json();
    expect(rows.map((r: { eventId: string }) => r.eventId).sort()).toEqual([a, b].sort());

    const rowOfB = rows.find((r: { eventId: string }) => r.eventId === b).id;
    const { events: after } = await (await change(token, { add: [c], remove: [a, rowOfB] })).json();
    expect(after.map((r: { eventId: string }) => r.eventId)).toEqual([c]);
  });

  it('never touches another visitor’s calendar', async () => {
    const mine = await fresh();
    const theirs = await fresh();
    const [a] = await someEvents(1);
    const { events: rows } = await (await change(theirs.token, { add: [a], remove: [] })).json();
    await change(mine.token, { add: [], remove: [a, rows[0].id] });
    const left = await (await GET(req('GET', '/api/draft', theirs.token))).json();
    expect(left.events).toHaveLength(1);
  });

  it('refuses a body it does not know', async () => {
    const { token } = await fresh();
    for (const body of [{}, { add: ['x'], remove: [] }, { add: [], remove: [], more: 1 }]) {
      expect((await change(token, body)).status).toBe(400);
    }
  });
});

describe('listNationalEventViews', () => {
  const slugs = ['t-nat-on', 't-nat-off', 't-intl-on'].map((s) => `${s}-${Date.now()}`);
  afterAll(async () => {
    await db.delete(events).where(inArray(events.slug, slugs));
  });

  it('returns only active national events with occurrences in the span', async () => {
    const base = { titleEn: 'x', recurrence: 'gregorian_fixed' as const, gMonth: 3, gDay: 5 };
    const [on, off, intl] = await db
      .insert(events)
      .values([
        { ...base, slug: slugs[0], titleAr: 'وطنية فعالة', kind: 'national', color: '#123456', active: true },
        { ...base, slug: slugs[1], titleAr: 'وطنية معطلة', kind: 'national', color: '#654321', active: false },
        { ...base, slug: slugs[2], titleAr: 'دولية', kind: 'international', color: '#abcdef', active: true },
      ])
      .returning({ id: events.id });

    const views = await listNationalEventViews('2027-01-01', 'ar', '#6d3df5');
    const ids = views.map((v) => v.eventId);
    expect(ids).toContain(on.id);
    expect(ids).not.toContain(off.id);
    expect(ids).not.toContain(intl.id);
    expect(views.every((v) => v.kind === 'national')).toBe(true);
    const mine = views.find((v) => v.eventId === on.id)!;
    expect(mine.color).toBe('#123456');
    expect(mine.title).toBe('وطنية فعالة');
    expect(mine.occurrences.length).toBeGreaterThan(0);
    expect(mine.occurrences[0].start).toBe('2027-03-05');
  });
});
