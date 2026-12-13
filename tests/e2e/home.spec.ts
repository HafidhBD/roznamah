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
  // National occasions fill the month even without a draft (the year starts in January).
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
  await page.goto('/');
  await expect(page.getByTestId('hero-preview').locator('img').first()).toBeVisible();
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
