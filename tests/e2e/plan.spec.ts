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

  // Everything suggested is already in the calendar; the visitor takes out what does not suit.
  const count = page.getByTestId('plan-bar');
  await expect(page.getByTestId('auto-added')).toBeVisible();
  await expect(count).toHaveAttribute('data-count', String(items.length));
  await expect(page.getByTestId('add-high')).toHaveCount(0);
  const removed = await cards.nth(0).locator('h4').innerText();
  await cards.nth(0).getByTestId('rec-toggle').click();
  await cards.nth(1).getByTestId('rec-toggle').click();
  await expect(count).toHaveAttribute('data-count', String(items.length - 2));
  await expect(page.locator('[data-testid="rec-toggle"][aria-busy]')).toHaveCount(0);
  await saved;

  // Asking again does not bring them back.
  await page.getByTestId('recommend-btn').click();
  await expect(page.getByTestId('recommend-btn')).toBeEnabled();
  await expect(count).toHaveAttribute('data-count', String(items.length - 2));
  await expect(cards.filter({ hasText: removed }).first().getByTestId('rec-toggle')).toHaveAttribute('aria-pressed', 'false');

  await remember(page.context());
  await page.reload();
  await expect(page.getByTestId('sector-government')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('chip-health')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('chip-awareness')).toHaveAttribute('aria-pressed', 'true');
  await expect(count).toHaveAttribute('data-count', String(items.length - 2));
  await expect(page.getByTestId('auto-added')).toHaveCount(0);

  const other = await browser.newContext();
  const page2 = await other.newPage();
  await page2.goto(`${baseURL}/`);
  await expect(page2.getByTestId('plan-bar')).toHaveCount(0);
  await remember(other);
  await other.close();
});

test('suggesting needs a sector and a field, and says so', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('recommend-btn').click();
  await expect(page.getByTestId('plan-need-answers')).toBeVisible();
  await expect(page.getByTestId('rec-card')).toHaveCount(0);
  await page.getByTestId('sector-private').click();
  await page.getByTestId('answer-field').getByTestId('chip-marketing').click();
  await expect(page.getByTestId('plan-need-answers')).toHaveCount(0);
  await page.getByTestId('recommend-btn').click();
  await expect(page.getByTestId('rec-card').first()).toBeVisible();
  await remember(page.context());
});

test('the shown list is added or taken out in one press, and only it', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('sector-private').click();
  await page.getByTestId('chip-media').click();
  await page.getByTestId('recommend-btn').click();
  const cards = page.getByTestId('rec-card');
  await expect(cards.first()).toBeVisible();
  await remember(page.context());
  const all = await cards.count();
  await page.getByTestId('rec-filter-high').click();
  const high = await cards.count();
  expect(high).toBeLessThan(all);

  const bar = page.getByTestId('plan-bar');
  await page.getByTestId('remove-shown').click();
  await expect(bar).toHaveAttribute('data-count', String(all - high));
  await page.getByTestId('add-shown').click();
  await expect(bar).toHaveAttribute('data-count', String(all));
  await page.getByTestId('rec-filter-all').click();
  await page.getByTestId('remove-shown').click();
  await expect(bar).toHaveCount(0);
});

test('a failed add or remove is undone and shown to the visitor', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('sector-private').click();
  await page.getByTestId('chip-retail').click();
  await page.getByTestId('recommend-btn').click();
  const card = page.getByTestId('rec-card').first();
  const toggle = card.getByTestId('rec-toggle');
  const bar = page.getByTestId('plan-bar');
  await expect(card).toBeVisible();
  await remember(page.context());
  await expect(page.locator('[data-testid="rec-toggle"][aria-busy]')).toHaveCount(0);
  const n = Number(await bar.getAttribute('data-count'));

  const fail = () => page.route('**/api/draft/events', (route) => route.fulfill({ status: 500, body: '{}' }));
  await fail();
  await toggle.click();
  await expect(page.getByTestId('plan-error')).toHaveText(/تعذّرت إزالة المناسبة/);
  await expect(bar).toHaveAttribute('data-count', String(n));
  await page.unroute('**/api/draft/events');

  await toggle.click();
  await expect(bar).toHaveAttribute('data-count', String(n - 1));
  await expect(page.getByTestId('plan-error')).toHaveCount(0);
  await expect(toggle).not.toHaveAttribute('aria-busy');

  await fail();
  await toggle.click();
  await expect(page.getByTestId('plan-error')).toHaveText(/تعذّرت إضافة المناسبة/);
  await expect(bar).toHaveAttribute('data-count', String(n - 1));
  await page.getByTestId('plan-error').getByRole('button').click();
  await expect(page.getByTestId('plan-error')).toHaveCount(0);
});
