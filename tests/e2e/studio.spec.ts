import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import postgres from 'postgres';

const tokens: string[] = [];
async function remember(ctx: BrowserContext) {
  for (const c of await ctx.cookies()) if (c.name === 'rz_draft') tokens.push(c.value);
}

test.afterAll(async () => {
  if (!tokens.length || !process.env.DATABASE_URL) return;
  const sql = postgres(process.env.DATABASE_URL);
  await sql`delete from calendars where draft_token = any(${tokens})`;
  await sql.end();
});

const START = '2027-01-01';
const NATIONAL = 'اليوم الوطني';

async function seed(page: Page, titles: string[]) {
  const patch = await page.request.patch('/api/draft', {
    data: { startMonth: START },
  });
  expect(patch.ok()).toBeTruthy();
  if (titles.length) {
    const recs = await page.request.post('/api/recommendations', {
      data: {
        selections: { sector: null, fields: [], audiences: [], uses: [] },
        startMonth: START,
      },
    });
    const { items } = (await recs.json()) as {
      items: { eventId: string; titleAr: string }[];
    };
    const eventIds = titles.map((t) => items.find((i) => i.titleAr === t)!.eventId);
    expect((await page.request.post('/api/draft/events', { data: { eventIds } })).ok()).toBeTruthy();
  }
  await remember(page.context());
}

const preview = (page: Page) => page.getByTestId('preview');
const savedState = (page: Page) => expect(page.getByTestId('save-state')).toHaveAttribute('data-state', 'saved');

/** Goes to the preview page with the given index (0 = cover, 1..12 = months). */
async function goToPage(page: Page, index: number) {
  const indicator = page.getByTestId('preview-index');
  for (let i = 0; i < 14; i++) {
    const current = Number(await indicator.getAttribute('data-index'));
    if (current === index) return;
    await page.getByTestId(current < index ? 'preview-next' : 'preview-prev').click();
  }
  throw new Error(`could not reach page ${index}`);
}

test('studio: the customer sets how the calendar reads; the look is fixed, in the page and on the server', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await seed(page, [NATIONAL]);
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');

  // Nothing on offer for a name, a logo, colours, a font, a template or contacts.
  await expect(page.locator('aside input:not([type="checkbox"]), aside [type="file"]')).toHaveCount(0);
  await expect(page.locator('[data-testid^="template-"], [data-testid^="font-"]')).toHaveCount(0);
  await expect(preview(page).locator('[data-template]')).toHaveAttribute('data-template', 'photo');
  for (const design of [
    { orgNameAr: 'جهة' },
    { template: 'official' },
    { primary: '#112233' },
    { logoPath: 'x/y.png' },
  ])
    expect((await page.request.patch('/api/draft', { data: { design } })).status()).toBe(400);
  expect((await page.request.get('/api/draft/logo')).status()).toBe(404);

  // Occasions show on their month, with the Hijri dates and the language the customer picks.
  await goToPage(page, 9);
  const month = preview(page).locator('[data-page="month"]');
  await expect(month).toContainText(NATIONAL);
  await expect(month.locator('.rzp-hijri')).toBeVisible();
  await page.getByTestId('toggle-hijri').uncheck();
  await expect(month.locator('.rzp-hijri')).toHaveCount(0);
  await page.getByTestId('language-en').click();
  await expect(month).toContainText('National Day');

  // The Waves signature, with its accounts, on every page.
  for (let i = 0; i <= 12; i++) {
    await goToPage(page, i);
    await expect(preview(page).locator('[data-waves-stamp]')).toBeVisible();
    await expect(preview(page).locator('[data-waves-accounts] li')).toHaveText([
      '@waves_pro',
      '@waves.pro',
      '@waves_pro',
      'waves.sa',
      'Waves Marketing Solutions',
    ]);
  }

  await savedState(page);
  await page.reload();
  await expect(page.getByTestId('toggle-hijri')).not.toBeChecked();
  await expect(page.getByTestId('language-en')).toHaveAttribute('aria-checked', 'true');

  await page.getByTestId('edit-occasions').click();
  await expect(page).toHaveURL(/\/calendar$/);
});

test('studio has no horizontal overflow at 390px', async ({ page }) => {
  await seed(page, []);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/studio');
  await expect(preview(page).locator('[data-waves-stamp]')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});
