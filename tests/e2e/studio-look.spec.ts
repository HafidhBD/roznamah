import { expect, test } from '@playwright/test';

test('preview column stays in view while settings scroll', async ({ browser }) => {
  // A fresh visitor: the studio previews the default design without creating a draft.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/studio');
  const preview = page.getByTestId('preview');
  await expect(preview).toBeVisible();
  await page.mouse.wheel(0, 1200);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(600);

  const headerBottom = await page.locator('header').first().evaluate((el) => el.getBoundingClientRect().bottom);
  const top = await preview.evaluate((el) => el.getBoundingClientRect().top);
  // Below the sticky site header, and still on screen.
  expect(top).toBeGreaterThanOrEqual(headerBottom);
  expect(top).toBeLessThan(900);
  await ctx.close();
});

test('studio controls use the shared radiogroups and switches', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/studio');
  await expect(page.getByTestId('language-ar')).toHaveAttribute('role', 'radio');
  await expect(page.getByTestId('toggle-hijri')).toHaveAttribute('role', 'switch');
  await expect(page.getByTestId('font-plex')).toHaveAttribute('aria-pressed', /true|false/);
  await ctx.close();
});

test('studio content lines up with the header at wide screens', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/studio');
  const brand = await page.getByTestId('brand').evaluate((el) => el.getBoundingClientRect().right);
  const title = await page.locator('main h1').first().evaluate((el) => el.getBoundingClientRect().right);
  expect(Math.abs(brand - title)).toBeLessThanOrEqual(1);
  await ctx.close();
});
