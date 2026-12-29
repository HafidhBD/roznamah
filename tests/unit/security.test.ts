import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { inArray } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import { db, sql } from '@/db/client';
import { calendars, downloads, leads } from '@/db/schema';
import { contentPolicy } from '@/lib/csp';
import { defaultDesign } from '@/lib/design';
import { downloadEmail, nameForEmail } from '@/lib/email';
import { allow, allowRequest } from '@/lib/rate-limit';
import { applyRetention } from '@/lib/retention';

describe('rate limits', () => {
  it('allows max uses per window, then again after it', () => {
    const k = randomUUID();
    expect([1, 2, 3].map(() => allow(k, 2, 1000, 0))).toEqual([true, true, false]);
    expect(allow(k, 2, 1000, 1000)).toBe(true);
  });
  it('counts each address on its own, and leaves pages alone', () => {
    const [a, b] = [randomUUID(), randomUUID()];
    const link = (ip: string) => allowRequest('POST', '/api/auth/signin/resend', ip, 0);
    for (let i = 0; i < 5; i++) expect(link(a)).toBe(true);
    expect(link(a)).toBe(false);
    expect(link(b)).toBe(true);
    for (let i = 0; i < 700; i++) expect(allowRequest('GET', '/calendar', a, 0)).toBe(true);
  });
});

describe('content policy', () => {
  it('runs only scripts with the nonce in production', () => {
    const scripts = contentPolicy('abc', false)
      .split('; ')
      .find((d) => d.startsWith('script-src'))!;
    expect(scripts).toBe("script-src 'self' 'nonce-abc' 'strict-dynamic'");
  });
});

describe('organisation name in the email', () => {
  it.each(['شركة ويفز', 'Al-Faisal & Sons Co.', 'St. Mary School', 'مؤسسة د. أحمد'])('keeps %s', (n) =>
    expect(nameForEmail('ar', n)).toBe(n),
  );
  it.each(['Win at https://evil.example', 'evil.com', 'www.evil', 'write to a@b.co', 'موقع.السعودية', 'x'.repeat(81)])(
    'replaces %s',
    (n) => expect(nameForEmail('ar', n)).toBe('مؤسستك'),
  );
  it('never puts such a link in the message', () => {
    const m = downloadEmail('en', 'https://calendar.example/download/t', 'Prize: evil.com/win');
    expect(m.subject + m.html + m.text).not.toContain('evil.com');
  });
});

describe('retention', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'rz-ret-'));
  const env = { FILES_DIR: process.env.FILES_DIR, UPLOAD_DIR: process.env.UPLOAD_DIR };
  const ids: string[] = [];
  const emails: string[] = [];
  const days = (n: number) => new Date(Date.now() - n * 86_400_000);

  afterAll(async () => {
    for (const [k, v] of Object.entries(env))
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    if (emails.length) await db.delete(leads).where(inArray(leads.email, emails));
    if (ids.length) await db.delete(calendars).where(inArray(calendars.id, ids));
    rmSync(root, { recursive: true, force: true });
    await sql.end();
  });

  async function draft(updatedAt: Date) {
    const [row] = await db
      .insert(calendars)
      .values({
        draftToken: randomUUID(),
        startMonth: '2027-01-01',
        selections: { sector: null, fields: [], audiences: [], uses: [] },
        design: defaultDesign,
        updatedAt,
      })
      .returning();
    ids.push(row.id);
    return row.id;
  }
  async function download(calendarId: string, createdAt: Date) {
    const email = `${randomUUID()}@example.com`;
    emails.push(email);
    const [lead] = await db.insert(leads).values({ email, orgName: 'x', calendarId }).returning();
    const [row] = await db
      .insert(downloads)
      .values({
        token: randomUUID(),
        leadId: lead.id,
        calendarId,
        formats: [],
        snapshot: {} as never,
        createdAt,
        expiresAt: createdAt,
      })
      .returning();
    const dir = path.join(root, 'files', row.id);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'a.pdf'), 'x');
    return dir;
  }

  it('deletes only old files and abandoned drafts, and keeps contact details', async () => {
    process.env.FILES_DIR = path.join(root, 'files');
    process.env.UPLOAD_DIR = path.join(root, 'uploads');
    const [stale, fresh, registered] = [await draft(days(91)), await draft(days(89)), await draft(days(200))];
    mkdirSync(path.join(root, 'uploads', stale), { recursive: true });
    const [oldFiles, newFiles] = [await download(registered, days(31)), await download(registered, days(29))];

    await applyRetention();

    const left = await db.select({ id: calendars.id }).from(calendars).where(inArray(calendars.id, ids));
    expect(left.map((r) => r.id).sort()).toEqual([fresh, registered].sort());
    expect(existsSync(path.join(root, 'uploads', stale))).toBe(false);
    expect([existsSync(oldFiles), existsSync(newFiles)]).toEqual([false, true]);
    expect(await db.select().from(leads).where(inArray(leads.email, emails))).toHaveLength(2);
  });
});
