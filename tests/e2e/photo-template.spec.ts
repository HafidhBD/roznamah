/**
 * The photo template (the default): a full-bleed month photo with a frosted panel holding the
 * month names, the date grid and the month's occasions, after the 2027 photo calendar.
 */
import path from 'node:path';
import { rmSync } from 'node:fs';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import postgres from 'postgres';

const tokens: string[] = [];
async function remember(ctx: BrowserContext) {
  for (const c of await ctx.cookies()) if (c.name === 'rz_draft') tokens.push(c.value);
}
test.afterAll(async () => {
  if (!tokens.length || !process.env.DATABASE_URL) return;
  const sql = postgres(process.env.DATABASE_URL);
  const rows = await sql<{ id: string }[]>`delete from calendars where draft_token = any(${tokens}) returning id`;
  const uploads = path.resolve(process.env.UPLOAD_DIR || './var/uploads');
  for (const { id } of rows) rmSync(path.join(uploads, id), { recursive: true, force: true });
  await sql.end();
});

const START = '2027-01-01';
const NATIONAL = 'اليوم الوطني';

async function seed(page: Page, titles: string[], design?: { language: string }) {
  const data = { startMonth: START, ...(design && { design }) };
  expect((await page.request.patch('/api/draft', { data })).ok()).toBeTruthy();
  if (titles.length) {
    const recs = await page.request.post('/api/recommendations', {
      data: { selections: { sector: null, fields: [], audiences: [], uses: [] }, startMonth: START },
    });
    const { items } = (await recs.json()) as { items: { eventId: string; titleAr: string }[] };
    const eventIds = titles.map((t) => items.find((i) => i.titleAr === t)!.eventId);
    expect((await page.request.post('/api/draft/events', { data: { eventIds } })).ok()).toBeTruthy();
  }
  await remember(page.context());
}

const preview = (page: Page) => page.getByTestId('preview');
async function goToPage(page: Page, index: number) {
  const indicator = page.getByTestId('preview-index');
  for (let i = 0; i < 14; i++) {
    const current = Number(await indicator.getAttribute('data-index'));
    if (current === index) return;
    await page.getByTestId(current < index ? 'preview-next' : 'preview-prev').click();
  }
  throw new Error(`could not reach page ${index}`);
}

test('the photo template is the default, first of the three cards', async ({ page }) => {
  await page.goto('/studio');
  await expect(preview(page).locator('[data-template]')).toHaveAttribute('data-template', 'photo');
  const cards = page.locator('[data-testid^="template-"]');
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toHaveAttribute('data-testid', 'template-photo');
  await expect(page.getByTestId('template-photo')).toHaveAttribute('aria-pressed', 'true');
});

test('a photo month page: photo, frosted panel, both month names, stacked year, one row per week', async ({ page }) => {
  await seed(page, [], { language: 'bi' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio');
  await goToPage(page, 2); // February 2027
  const month = preview(page).locator('[data-page="month"]');
  await expect(month.locator('.rzp-photo')).toHaveCount(1);
  await expect(month.locator('.rzp-panel')).toBeVisible();
  await expect(month.locator('.rzp-month-ar')).toHaveText('فبراير');
  await expect(month.locator('.rzp-month-en')).toHaveText('February');
  await expect(month.locator('.rzp-year')).toHaveText(/^20\s*27$/);
  await expect(month.locator('.rzp-dow')).toHaveCount(7);
  // Each month has its own theme.
  const feb = await month.locator('.rzp-page').getAttribute('data-theme');
  await goToPage(page, 3);
  const mar = await preview(page).locator('[data-page="month"] .rzp-page').getAttribute('data-theme');
  expect(feb).toBe('2');
  expect(mar).toBe('3');
  const rows = await preview(page)
    .locator('[data-page="month"] .rzp-grid')
    .evaluate((grid) => {
      const cells = [...grid.children];
      const weeks = [];
      for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
      return {
        tracks: getComputedStyle(grid).gridTemplateRows.split(' ').length,
        weeks: weeks.map((w) => w.some((c) => !c.classList.contains('is-outside'))),
      };
    });
  expect(rows.weeks.every(Boolean)).toBe(true);
  expect(rows.tracks).toBe(rows.weeks.length);
});

test('occasions: marked in the grid, listed under it, national days in their own colour', async ({ page }) => {
  await seed(page, [NATIONAL]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio');
  await goToPage(page, 9);
  const month = preview(page).locator('[data-page="month"]');
  const day = month.locator('[data-date="2027-09-23"]');
  await expect(day).toHaveClass(/has-occasion/);
  await expect(day).toHaveClass(/is-national/);
  await expect(month.locator('[data-date="2027-09-22"]')).not.toHaveClass(/has-occasion/);
  await expect(month.locator('.rzp-occasion')).toHaveCount(1);
  await expect(month.locator('.rzp-occasion').first()).toContainText(`23 سبتمبر: ${NATIONAL}`);
});

test('contact fields print at the foot of every page, and only when filled', async ({ page }) => {
  await seed(page, []);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio');
  await expect(preview(page).locator('[data-contacts]')).toHaveCount(0);
  await page.getByTestId('contact-website').fill('example.com');
  await page.getByTestId('contact-instagram').fill('@example');
  const contacts = preview(page).locator('[data-contacts]');
  await expect(contacts).toContainText('example.com');
  await expect(contacts).toContainText('@example');
  await expect(contacts.locator('[data-contact]')).toHaveCount(2);
  await goToPage(page, 5);
  await expect(preview(page).locator('[data-contacts] [data-contact]')).toHaveCount(2);
  await expect(page.getByTestId('save-state')).toHaveAttribute('data-state', 'saved');
  await page.reload();
  await expect(page.getByTestId('contact-website')).toHaveValue('example.com');
});

test('the Waves stamp closes the panel: bottom right, large enough to read, the contacts beside it, with no plate', async ({
  page,
}) => {
  await seed(page, []);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio');
  await page.getByTestId('contact-website').fill('example.com');
  await page.getByTestId('contact-instagram').fill('@example');
  await goToPage(page, 5);
  const month = preview(page).locator('[data-page="month"]');
  await expect(month.locator('[data-contacts] [data-contact]')).toHaveCount(2);
  const geo = await month.evaluate((sheet) => {
    const art = sheet.querySelector('.rz-art')!.getBoundingClientRect();
    const mm = (px: number) => (px / art.width) * 210;
    const s = sheet.querySelector('.rzp-stamp')!;
    // The mark itself, not the box around it: the box can span the panel while the mark sits mid-way.
    const b = s.querySelector('[data-waves-stamp]')!.getBoundingClientRect();
    const text = s.querySelector('.rz-stamp-text')!.getBoundingClientRect();
    const logo = s.querySelector('.rz-stamp-logo')!.getBoundingClientRect();
    const c = sheet.querySelector('[data-contacts]')!.getBoundingClientRect();
    return {
      inPanel: !!s.closest('.rzp-panel'),
      right: mm(art.right - b.right),
      left: mm(b.left - art.left),
      logoUnderText:
        logo.top >= text.bottom - 1 && Math.abs(mm(logo.left + logo.right - text.left - text.right) / 2) < 0.5,
      words: s.textContent,
      bottom: mm(art.bottom - b.bottom),
      logoWidth: mm(logo.width),
      besideContacts: c.right <= b.left && c.bottom <= logo.bottom + 1,
      plate: getComputedStyle(s).backgroundColor,
      logo: s.querySelector('img')!.getAttribute('src'),
    };
  });
  expect(geo.inPanel).toBe(true);
  expect(geo.right).toBeLessThan(12);
  expect(geo.left).toBeGreaterThan(170);
  expect(geo.logoWidth).toBeGreaterThan(20);
  expect(geo.logoUnderText).toBe(true);
  expect(geo.words).toBe('تصميم وإعداد');
  expect(geo.bottom).toBeLessThan(9);
  expect(geo.besideContacts).toBe(true);
  expect(geo.plate).toBe('rgba(0, 0, 0, 0)');
  expect(geo.logo).toBe('/brand/waves-white.png');

  // The cover, in English, whose stamp has the longer words: the contacts stay clear of it.
  expect((await page.request.patch('/api/draft', { data: { design: { language: 'en' } } })).ok()).toBeTruthy();
  await page.reload();
  for (const [index, kind] of [
    [0, 'cover'],
    [5, 'month'],
  ] as const) {
    await goToPage(page, index);
    const sheet = preview(page).locator(`[data-page="${kind}"]`);
    await expect
      .poll(
        () =>
          sheet.evaluate((el) => {
            const c = el.querySelector('[data-contacts]')!.getBoundingClientRect();
            return c.width && el.querySelector('[data-waves-stamp]')!.getBoundingClientRect().left - c.right;
          }),
        { message: kind },
      )
      .toBeGreaterThan(0);
  }
});

test('the cover is the supplied 2027 artwork, with the signature at the right and nothing else until filled', async ({
  page,
}) => {
  await seed(page, []);
  await page.goto('/studio');
  const cover = preview(page).locator('[data-page="cover"]');
  const art = cover.locator('.rzp-photo');
  await expect(art).toHaveAttribute('src', '/calendar/photos/light/cover-2027.jpg');
  await expect.poll(() => art.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await expect(cover.locator('[data-waves-stamp]')).toBeVisible();
  await expect(cover).toHaveText('تصميم وإعداد');

  const design = { orgNameAr: 'جهة الاختبار', title: 'التقويم السنوي لجهة الاختبار' };
  expect((await page.request.patch('/api/draft', { data: { design } })).ok()).toBeTruthy();
  await page.reload();
  await expect(cover.locator('.rzp-cover-org')).toHaveText('جهة الاختبار');
  await expect(cover.locator('.rzp-cover-title')).toHaveText('التقويم السنوي لجهة الاختبار');
});

test('a calendar of another year keeps the cover’s cloth and ribbon with its own year', async ({ page }) => {
  await seed(page, []);
  expect((await page.request.patch('/api/draft', { data: { startMonth: '2028-01-01' } })).ok()).toBeTruthy();
  await page.goto('/studio');
  const cover = preview(page).locator('[data-page="cover"]');
  await expect(cover.locator('.rzp-photo')).toHaveAttribute('src', '/calendar/photos/light/cover-blank.jpg');
  await expect(cover.locator('.rzp-cover-year')).toHaveText('2028');
});

for (const language of ['ar', 'bi'] as const) {
  test(`dense ${language} months keep the occasion list and contacts inside the panel`, async ({ page }) => {
    test.setTimeout(90_000);
    await seed(page, []);
    const design = { language, website: 'example.com', linkedin: 'linkedin.com/company/example' };
    expect((await page.request.patch('/api/draft', { data: { design } })).ok()).toBeTruthy();
    // January 2027 needs six week rows, June five; fourteen two-line occasions in each.
    for (const month of ['01', '06']) {
      for (let i = 1; i <= 14; i++) {
        const custom = {
          titleAr: `مناسبة طويلة العنوان جدًا للاختبار رقم ${i} تقام في منتصف الشهر مع ورش عمل وجلسات حوارية`,
          titleEn: `A rather long occasion title for testing number ${i}, with workshops and panel talks`,
          date: `2027-${month}-${String(i * 2).padStart(2, '0')}`,
        };
        expect((await page.request.post('/api/draft/events', { data: { custom } })).ok()).toBeTruthy();
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/studio');
    for (const index of [1, 6]) {
      await goToPage(page, index);
      const month = preview(page).locator('[data-page="month"]');
      await expect(month.locator('.rzp-occasions-more')).toBeVisible();
      const fits = await month.evaluate((el) => {
        const list = el.querySelector('.rzp-occasions')!.getBoundingClientRect();
        const contacts = el.querySelector('[data-contacts]')!.getBoundingClientRect();
        const stamp = el.querySelector('[data-waves-stamp]')!.getBoundingClientRect();
        const art = el.querySelector('.rz-art')!.getBoundingClientRect();
        const mm = art.width / 210; // the preview scales the page to fit
        // The foot keeps its margin: nothing is pushed toward the trim, or under the stamp.
        return (
          list.bottom <= Math.min(contacts.top, stamp.top) &&
          contacts.right <= stamp.left &&
          contacts.bottom <= art.bottom - 6.5 * mm
        );
      });
      expect(fits, `page ${index}`).toBe(true);
    }
  });
}

for (const language of ['ar', 'en', 'bi'] as const) {
  test(`the busiest month prints every occasion of the library (${language})`, async ({ page }) => {
    await seed(page, []);
    const sql = postgres(process.env.DATABASE_URL!);
    const ids = (await sql<{ id: string }[]>`select id from events where active and g_month in (4, 6)`).map(
      (r) => r.id,
    );
    await sql.end();
    expect((await page.request.post('/api/draft/events', { data: { eventIds: ids } })).ok()).toBeTruthy();
    expect((await page.request.patch('/api/draft', { data: { design: { language } } })).ok()).toBeTruthy();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/studio');
    for (const index of [4, 6]) {
      await goToPage(page, index);
      const month = preview(page).locator('[data-page="month"]');
      await expect(month.locator('.rzp-occasion').nth(10)).toBeVisible();
      await expect(month.locator('.rzp-occasions-more')).toHaveCount(0);
      const room = await month.evaluate((el) => {
        const list = el.querySelector('.rzp-occasions')!.getBoundingClientRect();
        const texts = [...el.querySelectorAll('.rzp-occasion-body')].map((t) => t.getBoundingClientRect());
        const foot = Math.min(
          el.querySelector('[data-waves-stamp]')!.getBoundingClientRect().top,
          el.querySelector('[data-contacts]')?.getBoundingClientRect().top ?? Infinity,
        );
        return {
          foot: foot - list.bottom,
          inside: texts.every((t) => t.left >= list.left - 1 && t.right <= list.right + 1),
          apart: texts.every((t, i) => !i || t.top >= texts[i - 1].bottom - 1),
        };
      });
      expect(room.foot, `page ${index}`).toBeGreaterThan(0);
      expect(room.inside).toBe(true);
      expect(room.apart).toBe(true);
    }
  });
}

test('every month shows its own installed photo, and the cover its artwork', async ({ page }) => {
  await seed(page, []);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio');
  for (const index of [0, 1, 6, 12]) {
    await goToPage(page, index);
    const img = preview(page).locator('[data-page] img.rzp-photo');
    const file = index === 0 ? 'cover-2027' : String(index).padStart(2, '0');
    await expect(img).toHaveAttribute('src', `/calendar/photos/light/${file}.jpg`);
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
});

test('month geometry follows the reference: grid from 118 mm, occasions from ~209 mm in large type', async ({
  page,
}) => {
  await seed(page, [NATIONAL]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio');
  await goToPage(page, 9);
  const g = await preview(page)
    .locator('[data-page="month"]')
    .evaluate((sheet) => {
      const art = sheet.querySelector('.rz-art')!.getBoundingClientRect();
      const mm = (px: number) => (px / art.width) * 210; // the artboard is 210 mm wide
      const top = (sel: string) => mm(sheet.querySelector(sel)!.getBoundingClientRect().top - art.top);
      const center = (el: Element) => {
        const r = el.getBoundingClientRect();
        return mm(r.top + r.height / 2 - art.top);
      };
      const pt = (sel: string) => (parseFloat(getComputedStyle(sheet.querySelector(sel)!).fontSize) * 72) / 96;
      return {
        firstRow: center(sheet.querySelector('.rzp-grid')!.children[0]),
        listTop: top('.rzp-occasions'),
        dayPt: pt('.rzp-day'),
        listPt: pt('.rzp-occasion'),
      };
    });
  expect(g.firstRow).toBeGreaterThan(115);
  expect(g.firstRow).toBeLessThan(121);
  expect(g.listTop).toBeGreaterThan(205);
  expect(g.listTop).toBeLessThan(212);
  expect(g.dayPt).toBeGreaterThanOrEqual(10.5);
  expect(g.listPt).toBeGreaterThanOrEqual(10.5);
});

for (const { language, first, ltr } of [
  // As in the reference: a bilingual calendar's week runs left to right under English day names.
  { language: 'bi', first: /^Sun/, ltr: true },
  // One in Arabic alone is Arabic throughout: its month name, its day names and the way its week runs.
  { language: 'ar', first: /^الأحد$/, ltr: false },
]) {
  test(`the week's names and direction in a ${language} calendar`, async ({ page }) => {
    await seed(page, [], { language });
    await page.goto('/studio');
    await goToPage(page, 9);
    const month = preview(page).locator('[data-page="month"]');
    await expect(month.locator('.rzp-month-en')).toHaveCount(ltr ? 1 : 0);
    const dows = month.locator('.rzp-dow');
    await expect(dows).toHaveCount(7);
    expect((await dows.first().textContent())!.trim()).toMatch(first);
    const cells = month.locator('.rzp-grid > *');
    for (const row of [dows, cells]) {
      const [a, b] = await Promise.all([row.nth(0).boundingBox(), row.nth(6).boundingBox()]);
      expect(a!.x < b!.x).toBe(ltr);
    }
  });
}

test('month names are set in the licensed display face as outlines; its font file never reaches the browser', async ({
  page,
}) => {
  // The site's text face (Thmanyah Sans) is served as a web font; the display face stays outlines only.
  const fontFiles: string[] = [];
  page.on('request', (r) => {
    if (/serif-?display/i.test(r.url())) fontFiles.push(r.url());
  });
  await seed(page, [], { language: 'bi' });
  await page.goto('/studio');
  await goToPage(page, 9);
  const month = preview(page).locator('[data-page="month"]');
  for (const [sel, name] of [
    ['.rzp-month-ar', 'سبتمبر'],
    ['.rzp-month-en', 'September'],
  ]) {
    const el = month.locator(sel);
    await expect(el).toHaveText(name);
    const art = el.locator('svg[data-outline]');
    await expect(art).toHaveCount(1);
    await expect(art).toHaveAccessibleName(name);
    expect(await art.locator('path').count()).toBeGreaterThan(3);
    expect((await art.boundingBox())!.height).toBeGreaterThan(10);
  }
  expect(fontFiles).toEqual([]);
});

test('months from the reference carry their partner logo at the foot of the photo, clear of the stamp', async ({
  page,
}) => {
  await seed(page, []);
  await page.goto('/studio');
  await goToPage(page, 1); // January: Sports Boulevard
  const month = preview(page).locator('[data-page="month"]');
  const logo = month.locator('img.rzp-partner');
  await expect(logo).toHaveAttribute('src', '/calendar/logos/light/01.webp');
  await expect(logo).toHaveAttribute('alt', 'المسار الرياضي');
  await expect
    .poll(() => logo.evaluate((img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  const geo = await month.evaluate((sheet) => {
    const art = sheet.querySelector('.rz-art')!.getBoundingClientRect();
    const mm = (px: number) => (px / art.width) * 210;
    const l = sheet.querySelector('.rzp-partner')!.getBoundingClientRect();
    const s = sheet.querySelector('.rzp-stamp')!.getBoundingClientRect();
    return {
      centre: mm(l.left + l.width / 2 - art.left),
      bottom: mm(art.bottom - l.bottom),
      overlap: !(l.bottom <= s.top || s.bottom <= l.top || l.right <= s.left || s.right <= l.left),
    };
  });
  expect(Math.abs(geo.centre - 52.5)).toBeLessThan(1.5); // centred on the photo half
  expect(geo.bottom).toBeGreaterThan(12);
  expect(geo.bottom).toBeLessThan(18);
  expect(geo.overlap).toBe(false);

  await goToPage(page, 3); // March has none in the reference
  await expect(preview(page).locator('[data-page="month"] .rzp-partner')).toHaveCount(0);
  await goToPage(page, 0); // nor does the cover
  await expect(preview(page).locator('[data-page="cover"] .rzp-partner')).toHaveCount(0);
});
