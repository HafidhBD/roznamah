import { expect, test } from '@playwright/test';

test('the settings stay in view while the preview scrolls', async ({ browser }) => {
  // A fresh visitor: the studio previews the default design without creating a draft.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/studio');
  await expect(page.getByTestId('preview')).toBeVisible();
  const settings = page.locator('main aside');
  const before = await settings.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  // Far enough for the panel to have left the screen's top, short of the end of the preview.
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), before);
  const headerBottom = await page
    .locator('header')
    .first()
    .evaluate((el) => el.getBoundingClientRect().bottom);
  // Below the sticky site header, and still on screen.
  await expect
    .poll(() => settings.evaluate((el) => el.getBoundingClientRect().top))
    .toBeGreaterThanOrEqual(headerBottom);
  await ctx.close();
});

test('studio controls use the shared radiogroups and switches', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/studio');
  await expect(page.getByTestId('language-ar')).toHaveAttribute('role', 'radio');
  await expect(page.getByTestId('toggle-hijri')).toHaveAttribute('role', 'switch');
  await expect(page.getByTestId('weekstart-0')).toHaveAttribute('role', 'radio');
  await expect(page.getByTestId('weekstart-0')).toHaveAttribute('aria-checked', /true|false/);
  await expect(page.getByRole('radiogroup').filter({ has: page.getByTestId('weekstart-0') })).toHaveCount(1);
  await ctx.close();
});

test('studio content lines up with the header at wide screens', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/studio');
  const brand = await page.getByTestId('brand').evaluate((el) => el.getBoundingClientRect().right);
  const title = await page
    .locator('main h1')
    .first()
    .evaluate((el) => el.getBoundingClientRect().right);
  expect(Math.abs(brand - title)).toBeLessThanOrEqual(1);
  await ctx.close();
});

test('preview headings wrap like the printed PDF', async ({ page }) => {
  // The print route does not load the site stylesheet, so site-wide heading rules must not reach the document.
  // The cover has no heading of its own until the customer writes a title; the month pages always do.
  await page.goto('/studio');
  await page.getByTestId('preview-next').click();
  const wrap = await page
    .getByTestId('preview')
    .locator('.rz-doc h1, .rz-doc h2, .rz-doc h3')
    .first()
    .evaluate((el) => getComputedStyle(el).getPropertyValue('text-wrap-style'));
  expect(wrap).not.toBe('balance');
});

test('a long address in the download confirmation wraps at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.route('**/api/downloads', (route) =>
    route.request().method() === 'POST' ? route.fulfill({ status: 200, body: '{}' }) : route.continue(),
  );
  await page.goto('/studio');
  await page.getByTestId('download').click();
  await page.getByTestId('dl-email').fill('a.very.long.mailbox.name.for.wrapping@subdomain.example-organisation.com');
  await page.getByTestId('dl-org').fill('Org');
  await page.getByTestId('dl-sector').selectOption('private');
  await page.getByTestId('download-submit').click();
  const email = page.getByTestId('download-success-email');
  await expect(email).toBeVisible();
  const fits = await email.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const dialog = el.closest('[data-testid="download-dialog"]')!.getBoundingClientRect();
    return el.scrollWidth <= el.clientWidth && box.left >= dialog.left && box.right <= dialog.right;
  });
  expect(fits).toBe(true);
});

test('the page-chip row fades at its end so it reads as a scroller', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio');
  const mask = await page.locator('main nav').evaluate((el) => getComputedStyle(el).getPropertyValue('mask-image'));
  expect(mask).toMatch(/gradient/);
});

test('a month page prints only the weeks it needs', async ({ page }) => {
  // A first visit starts the calendar next January; page 2 is February.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio', { waitUntil: 'networkidle' });
  const month = page.getByTestId('preview').locator('[data-page="month"]');
  await expect(async () => {
    await page.getByTestId('preview-page-2').click();
    await expect(month).toBeVisible({ timeout: 1000 });
  }).toPass();
  const rows = await month.evaluate((el) => {
    const grid = el.querySelector('.rzp-grid, .rzm-grid, .rzo-table')!;
    const cells = [...grid.children].filter((c) => !c.classList.contains('rzo-th'));
    const weeks = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    const tracks = getComputedStyle(grid).gridTemplateRows.split(' ').length - (grid.matches('.rzo-table') ? 1 : 0);
    return { tracks, weeks: weeks.map((w) => w.some((c) => !c.classList.contains('is-outside'))) };
  });
  expect(rows.weeks.length).toBeLessThanOrEqual(6);
  expect(rows.weeks.every(Boolean)).toBe(true);
  // The grid draws exactly one row per week: no blank trailing row.
  expect(rows.tracks).toBe(rows.weeks.length);
});
