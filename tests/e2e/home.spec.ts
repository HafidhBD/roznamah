import { rmSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type BrowserContext } from '@playwright/test';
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

const LOGO = path.join(__dirname, '../fixtures/logo.png');

test('fresh visitor sees a real calendar preview', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const res = await page.goto('/');
  expect(res?.headers()['set-cookie'] ?? '').not.toMatch(/rz_draft=/);
  const hero = page.getByTestId('hero-preview');
  await expect(hero).toBeVisible();
  await expect(hero.locator('[data-page="cover"]')).toHaveCount(1);
  await expect(hero.locator('[data-page="month"]')).toHaveCount(1);
  // National occasions fill the month even without a draft (the first month that has one).
  await expect(hero.locator('[data-page="month"]')).toContainText(/يوم التأسيس|يوم العلم|اليوم الوطني|يوم المعلم/);
  expect((await ctx.cookies()).some((c) => c.name === 'rz_draft')).toBe(false);
  await ctx.close();
});

test('hero CTA scrolls to the plan builder', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('hero-cta').click();
  await expect(page.locator('#plan')).toBeInViewport();
});

test('home makes no claims about unbuilt formats', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/ICS|Excel|PNG|إكسل/);
  await expect(page.getByTestId('how-it-works')).toContainText('A4');
});

test('uploaded logo appears in the hero', async ({ page }) => {
  await page.goto('/studio');
  await page.getByTestId('logo-input').setInputFiles(LOGO);
  await expect(page.getByTestId('preview').locator('[data-page="cover"] img[data-logo]')).toBeVisible();
  await remember(page.context());
  expect((await page.request.patch('/api/draft', { data: { design: { primary: '#0a7a5c' } } })).ok()).toBeTruthy();
  await page.goto('/');
  const cover = page.getByTestId('hero-preview').locator('[data-page="cover"]');
  await expect(cover.locator('img[data-logo]')).toBeVisible();
  // The visitor's own colour, not the Waves palette of a first visit.
  expect(await cover.evaluate((el) => getComputedStyle(el).getPropertyValue('--p').trim().toLowerCase())).toBe(
    '#0a7a5c',
  );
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

test('keyboard focus is visible on chips', async ({ page }) => {
  await page.goto('/');
  const chip = page.getByTestId('chip-health');
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    if (await chip.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(chip).toBeFocused();
  expect(await chip.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
});

test('a first visit previews the calendar in the Waves palette', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/');
  const primary = await page
    .getByTestId('hero-preview')
    .locator('[data-page="cover"]')
    .evaluate((el) => getComputedStyle(el).getPropertyValue('--p').trim().toLowerCase());
  expect(primary).toBe('#662d91');
  await ctx.close();
});

test('the plan bar stays hidden until the plan holds an occasion', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByTestId('hero-preview')).toBeVisible();
  await expect(page.getByTestId('plan-bar')).toHaveCount(0);
  await ctx.close();
});

test('the hero speaks as a gift from Waves, in both languages', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByTestId('hero-eyebrow')).toHaveText('إهداء من ويفز');
  await expect(page.locator('main h1').first()).toHaveText('عامك بتوقيعك');
  await expect(page.getByTestId('hero-lead')).toHaveText('على الغلاف اسمك، وبين الصفحات ألوانك ومناسباتك.');
  await expect(page.getByTestId('hero-body')).toHaveText(
    'حدّد مجال أعمالك، لنقترح عليك أبرز المناسبات والأيام العالمية التي تهمّك.',
  );
  await expect(page.getByTestId('hero-cta')).toHaveText('خطّط تقويمك');
  await page.getByTestId('lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByTestId('hero-eyebrow')).toHaveText('A gift from Waves');
  await expect(page.locator('main h1').first()).toHaveText('Your year, signed by you');
  await ctx.close();
});

test('the page closes with the gift and a way to download it', async ({ page }) => {
  await page.goto('/');
  const gift = page.getByTestId('home-gift');
  await expect(gift).toContainText('وعند الانتهاء من إعداد التقويم');
  await expect(gift.locator('h2')).toHaveText('الحي يحيّيك، وويفز تهديك');
  await expect(gift).toContainText(`تقويم ${new Date().getUTCFullYear() + 1} بتوقيعك`);
  const cta = gift.getByTestId('gift-cta');
  await expect(cta).toHaveText('حمّل تقويمك');
  await expect(cta).toHaveAttribute('href', '/studio');
});

test('the home page ends without a dead band above the footer', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/');
  const end = await page.getByTestId('home-gift').evaluate((el) => el.getBoundingClientRect().bottom + scrollY);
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
    await page.getByTestId('recommend-btn').click();
    await page.getByTestId('rec-card').first().getByTestId('rec-toggle').click();
    await expect(page.getByTestId('plan-count')).toHaveText('1');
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
  await page.getByTestId('recommend-btn').click();
  await page.getByTestId('rec-card').first().getByTestId('rec-toggle').click();
  await expect(page.getByTestId('plan-count')).toHaveText('1');
  await remember(ctx);
  const gap = await page.getByTestId('site-footer').evaluate((el) => {
    return document.documentElement.scrollHeight - Math.round(el.getBoundingClientRect().bottom + scrollY);
  });
  expect(gap).toBeLessThanOrEqual(1);
  await ctx.close();
});
