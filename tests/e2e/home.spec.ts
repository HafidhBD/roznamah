import { readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type BrowserContext } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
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

test('fresh visitor sees the 2027 hero without starting a draft', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const res = await page.goto('/');
  expect(res?.headers()['set-cookie'] ?? '').not.toMatch(/rz_draft=/);
  const hero = page.getByTestId('hero');
  await expect(hero).toBeVisible();
  await expect(page.getByTestId('hero-logo')).toBeVisible();
  await expect(page.getByTestId('hero-year')).toBeVisible();
  await expect(page.getByTestId('hero-photo')).toHaveCount(4);
  // Every hero image loads (a missing file would show as a 0-width image).
  const broken = await hero.locator('img').evaluateAll((imgs) =>
    imgs.filter((i) => !(i as HTMLImageElement).complete || (i as HTMLImageElement).naturalWidth === 0).length,
  );
  expect(broken).toBe(0);
  expect((await ctx.cookies()).some((c) => c.name === 'rz_draft')).toBe(false);
  await ctx.close();
});

test('the hero photos take turns, and stay still for reduced motion', async ({ browser }) => {
  const photos = (page: import('@playwright/test').Page) =>
    page.locator('[data-testid=hero-photo] img[data-src]').evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).dataset.src).join());
  const moving = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await moving.newPage();
  await page.goto('/');
  const first = await photos(page);
  await expect.poll(() => photos(page), { timeout: 12_000 }).not.toBe(first);
  await moving.close();

  const still = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const calm = await still.newPage();
  await calm.goto('/');
  const before = await photos(calm);
  await calm.waitForTimeout(7_000);
  expect(await photos(calm)).toBe(before);
  await still.close();
});

test('hero CTA scrolls to the plan builder', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('hero-cta').click();
  await expect(page.locator('#plan')).toBeInViewport();
});

test('the first thing on the home page is the ready-made annual calendar, in the visitor’s language', async ({ browser }) => {
  // The worker prints it once at the start of the run.
  const ctx = await browser.newContext({ viewport: { width: 375, height: 667 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const button = page.getByTestId('hero-annual');
  await expect(async () => {
    await page.goto('/');
    await expect(button).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 90_000 });
  await expect(button).toContainText('حمّل التقويم السنوي');
  // All three buttons stand clear of the steps at the foot of a short phone, the annual calendar first.
  const bar = (await page.locator('nav:has([data-testid^=bottom-nav-])').boundingBox())!;
  const tops = [];
  for (const id of ['hero-annual', 'hero-cta', 'hero-open']) {
    const box = (await page.getByTestId(id).boundingBox())!;
    expect(box.y + box.height, id).toBeLessThanOrEqual(bar.y);
    tops.push(box.y);
  }
  expect(tops[0]).toBeLessThan(tops[1]);

  const save = async () => {
    const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
    return { name: download.suggestedFilename(), pdf: await PDFDocument.load(readFileSync(await download.path())) };
  };
  const ar = await save();
  expect(ar.name).toBe('تقويم ويفز السنوي 2027.pdf');
  expect(ar.pdf.getPageCount()).toBe(13);
  expect(ar.pdf.getTitle()).toBe('تقويم ويفز السنوي');
  expect((await ctx.cookies()).some((c) => c.name === 'rz_draft'), 'no calendar is started for it').toBe(false);

  await page.getByTestId('lang-toggle').click();
  await expect(button).toContainText('Download the annual calendar');
  expect((await save()).name).toBe('Waves Annual Calendar 2027.pdf');
  expect((await page.request.get('/api/annual/fr')).status()).toBe(404);
  await ctx.close();
});

test('home makes no claims about unbuilt formats', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/ICS|Excel|PNG|إكسل/);
  await expect(page.getByTestId('closing-band')).toContainText('A4');
});

test('recommendation cards show kind, no emoji', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('sector-government').click();
  await page.getByTestId('chip-health').click();
  await page.getByTestId('recommend-btn').click();
  await remember(page.context());
  const card = page.getByTestId('rec-card').first();
  await expect(card).toBeVisible();
  const kind = (await card.getByTestId('rec-kind').innerText()).trim();
  expect(['وطنية', 'دينية', 'عالمية', 'مهنية', 'تجارية']).toContain(kind);
  await expect(card.getByTestId('rec-fit')).toBeVisible();
  expect(await card.innerText()).not.toMatch(/\p{Extended_Pictographic}/u);
});

test('keyboard focus is visible on the options of a question opened from the keyboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('chip-health')).toBeHidden();
  await page.getByTestId('step-field').focus();
  await page.keyboard.press('Enter');
  // The opened question's title takes the focus its button had.
  await expect(page.locator('#answer-field-title')).toBeFocused();
  const chip = page.getByTestId('chip-health');
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    if (await chip.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(chip).toBeFocused();
  expect(await chip.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
});

for (const width of [390, 1440]) {
  test(`four questions at ${width}px: one open, a sector leads to the next, answers show when closed`, async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('/');
    const open = page.locator('.rz-question[data-open]');
    await expect(open).toHaveCount(1);
    await expect(open).toHaveAttribute('data-testid', 'answer-sector');
    await expect(page.getByTestId('results-waiting')).toBeVisible();

    await page.getByTestId('sector-government').click();
    await expect(open).toHaveAttribute('data-testid', 'answer-field');
    await expect(page.getByTestId('step-sector')).toContainText('حكومي');
    await expect(page.getByTestId('step-sector')).toContainText('تغيير');

    await page.getByTestId('chip-health').click();
    await page.getByTestId('chip-education').click();
    await page.getByTestId('step-audience').click();
    await expect(open).toHaveAttribute('data-testid', 'answer-audience');
    await expect(page.getByTestId('step-field')).toContainText('الصحة، التعليم');
    await expect(page.getByTestId('chip-health')).toBeHidden();

    // Going back to change the sector stays on it: the next question is already answered.
    await page.getByTestId('step-sector').click();
    await page.getByTestId('sector-private').click();
    await page.waitForTimeout(700);
    await expect(open).toHaveAttribute('data-testid', 'answer-sector');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await remember(ctx);
    await ctx.close();
  });
}

test('the live calendar follows the answers, and its count is what gets suggested', async ({ page }) => {
  await page.goto('/');
  const live = page.getByTestId('live-calendar');
  const count = page.getByTestId('live-count');
  // Before any answer it holds the national and religious occasions every calendar has.
  await expect(count).toContainText('وطنية ودينية');
  const before = Number(await count.getAttribute('data-count'));
  expect(before).toBeGreaterThan(0);

  await page.getByTestId('sector-government').click();
  await page.getByTestId('chip-health').click();
  await expect(count).toContainText('إجاباتك');
  const after = Number(await count.getAttribute('data-count'));
  expect(after).toBeGreaterThan(before);

  await page.getByTestId('live-month-2').click();
  await expect(page.getByTestId('live-month-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(live.getByRole('heading')).toContainText('فبراير');
  await expect(page.getByTestId('live-sheet')).toContainText('يوم التأسيس');
  await expect(live.locator('.rz-sheet__day[data-on]').filter({ hasText: '22' })).toHaveCount(1);

  await page.getByTestId('recommend-btn').click();
  await expect(page.getByTestId('rec-card')).toHaveCount(after);
  await remember(page.context());
});

test('the header carries the Waves mark beside the calendar name', async ({ page }) => {
  await page.goto('/');
  const brand = page.getByTestId('brand');
  await expect(brand).toHaveText('تقويم ويفز السنوي');
  await expect
    .poll(() => brand.locator('img').evaluate((i) => (i as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
});

test('the closing band carries the invitation, the printed calendar and the marks', async ({ page }) => {
  await page.goto('/');
  const band = page.getByTestId('closing-band');
  await band.scrollIntoViewIfNeeded();
  await expect(band.getByRole('heading')).toHaveText('اختر قطاعك ومجالك');
  await expect(band.getByRole('link', { name: 'خطّط تقويمك' })).toHaveAttribute('href', '#plan');
  await expect(band.getByAltText('Great Place To Work')).toBeVisible();
  await expect
    .poll(() => band.locator('img').evaluateAll((all) => all.every((i) => (i as HTMLImageElement).naturalWidth > 0)))
    .toBe(true);
});

test('the plan bar stays hidden until the plan holds an occasion', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByTestId('hero')).toBeVisible();
  await expect(page.getByTestId('plan-bar')).toHaveCount(0);
  await ctx.close();
});

test('the hero names the year and its two ways in, in both languages', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('main h1').first()).toHaveText('عامك بتوقيعك');
  await expect(page.getByTestId('hero-cta')).toHaveText('خطّط تقويمك');
  await expect(page.getByTestId('hero-open')).toHaveText('افتح تقويمك');
  await expect(page.getByTestId('hero-open')).toHaveAttribute('href', '/calendar');
  await page.getByTestId('lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('main h1').first()).toHaveText('Your year, signed by you');
  await expect(page.getByTestId('hero-cta')).toHaveText('Plan your calendar');
  await expect(page.getByTestId('hero-open')).toHaveText('Open your calendar');
  await ctx.close();
});

test('the gift greeting waits for the finished calendar, not the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('hero')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('الحي يحيّيك');
  await expect(page.locator('body')).not.toContainText('وعند الانتهاء');
});

test('the home page ends without a dead band above the footer', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/');
  const end = await page.getByTestId('closing-band').evaluate((el) => el.getBoundingClientRect().bottom + scrollY);
  const footer = await page.getByTestId('site-footer').evaluate((el) => el.getBoundingClientRect().top + scrollY);
  expect(footer - end).toBeLessThanOrEqual(112);
  await ctx.close();
});

test('with the plan bar showing, the footer controls stay reachable', async ({ browser }) => {
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.getByTestId('sector-private').click();
    await page.getByTestId('chip-retail').click();
    await page.getByTestId('recommend-btn').click();
    await expect(page.getByTestId('plan-bar')).toBeVisible();
    await remember(ctx);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect
      .poll(() => page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight))
      .toBe(true);
    for (const id of ['footer-privacy', 'footer-lang-toggle']) {
      const hit = await page.getByTestId(id).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      });
      expect(hit, `${id} at ${width}`).toBe(true);
    }
    await ctx.close();
  }
});

test('with the plan bar showing, the footer tint reaches the end of the page', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/');
  await page.getByTestId('sector-private').click();
  await page.getByTestId('chip-retail').click();
  await page.getByTestId('recommend-btn').click();
  await expect(page.getByTestId('plan-bar')).toBeVisible();
  await remember(ctx);
  const gap = await page.getByTestId('site-footer').evaluate((el) => {
    return document.documentElement.scrollHeight - Math.round(el.getBoundingClientRect().bottom + scrollY);
  });
  expect(gap).toBeLessThanOrEqual(1);
  await ctx.close();
});
