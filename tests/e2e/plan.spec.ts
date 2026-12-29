import { expect, test, type BrowserContext } from '@playwright/test';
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

test('plan builder: recommend, add, persist, isolate', async ({ page, browser, baseURL }) => {
  await page.goto('/');
  await page.getByTestId('sector-government').click();
  await page.getByTestId('chip-health').click();
  await page.getByTestId('step-use').click();
  await page.getByTestId('chip-awareness').click();
  // let the debounced draft save land before reloading later
  const saved = page.waitForResponse((r) => r.url().includes('/api/draft') && r.request().method() === 'PATCH');
  const recsResponse = page.waitForResponse((r) => r.url().endsWith('/api/recommendations') && r.ok());
  await page.getByTestId('recommend-btn').click();
  const { items } = (await (await recsResponse).json()) as { items: { band: string }[] };

  // Every suggestion shows at once, month by month: no paging.
  const cards = page.getByTestId('rec-card');
  await expect(cards.first()).toBeVisible();
  expect(items.length).toBeGreaterThan(12);
  await expect(cards).toHaveCount(items.length);
  await expect(page.getByTestId('show-more')).toHaveCount(0);
  await expect(page.getByTestId('rec-reasons').filter({ hasText: 'الصحة' }).first()).toBeVisible();
  await expect(page.getByTestId('rec-card').filter({ hasText: 'اليوم الوطني' }).first()).toBeVisible();
  await expect(page.getByTestId('rec-month-jump').first()).toBeVisible();

  // The fit filter narrows the list and the full list comes back.
  await page.getByTestId('rec-filter-high').click();
  await expect(cards).toHaveCount(items.filter((i) => i.band === 'high').length);
  await page.getByTestId('rec-filter-all').click();
  await expect(cards).toHaveCount(items.length);

  await cards.nth(0).getByTestId('rec-toggle').click();
  await cards.nth(1).getByTestId('rec-toggle').click();
  await expect(page.getByTestId('plan-count')).toHaveText('2');
  await saved;

  await remember(page.context());
  await page.reload();
  await expect(page.getByTestId('sector-government')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('chip-health')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('chip-awareness')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('plan-count')).toHaveText('2');

  const other = await browser.newContext();
  const page2 = await other.newPage();
  await page2.goto(`${baseURL}/`);
  await expect(page2.getByTestId('plan-bar')).toHaveCount(0);
  await remember(other);
  await other.close();
});

test('a failed add or remove is shown to the visitor', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('sector-private').click();
  await page.getByTestId('recommend-btn').click();
  const card = page.getByTestId('rec-card').first();
  await expect(card).toBeVisible();
  await remember(page.context());

  await page.route('**/api/draft/events', (route) =>
    route.request().method() === 'POST' ? route.fulfill({ status: 500, body: '{}' }) : route.continue(),
  );
  await card.getByTestId('rec-toggle').click();
  await expect(page.getByTestId('plan-error')).toHaveText(/تعذّرت إضافة المناسبة/);
  await expect(page.getByTestId('plan-bar')).toHaveCount(0);
  await page.unroute('**/api/draft/events');

  await card.getByTestId('rec-toggle').click();
  await expect(page.getByTestId('plan-count')).toHaveText('1');
  await expect(page.getByTestId('plan-error')).toHaveCount(0);

  await page.route('**/api/draft/events?id=*', (route) => route.fulfill({ status: 500, body: '{}' }));
  await card.getByTestId('rec-toggle').click();
  await expect(page.getByTestId('plan-error')).toHaveText(/تعذّرت إزالة المناسبة/);
  await expect(page.getByTestId('plan-count')).toHaveText('1');
  await page.getByTestId('plan-error').getByRole('button').click();
  await expect(page.getByTestId('plan-error')).toHaveCount(0);
});
