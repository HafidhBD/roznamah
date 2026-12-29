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
const EMOJI = /\p{Extended_Pictographic}/u;

/** Adds every national occasion to the page's draft through the API (shares the page's cookies). */
async function seedNational(page: Page) {
  expect((await page.request.patch('/api/draft', { data: { startMonth: START } })).ok()).toBeTruthy();
  const recs = await page.request.post('/api/recommendations', {
    data: { selections: { sector: null, fields: [], audiences: [], uses: [] }, startMonth: START },
  });
  const { items } = (await recs.json()) as { items: { eventId: string; kind: string }[] };
  const eventIds = items.filter((i) => i.kind === 'national').map((i) => i.eventId);
  expect(eventIds.length).toBeGreaterThan(0);
  expect((await page.request.post('/api/draft/events', { data: { eventIds } })).ok()).toBeTruthy();
  await remember(page.context());
}

test('calendar views show no emoji', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await seedNational(page);
  await page.goto('/calendar');
  await page.getByTestId('strip-2027-09').click();
  const grid = page.getByTestId('month-grid');
  await expect(grid.getByTestId('pill').first()).toBeVisible();
  expect(await grid.innerText()).not.toMatch(EMOJI);

  const recsLoaded = page.waitForResponse((r) => r.url().endsWith('/api/recommendations'));
  await page.getByTestId('day-2027-09-23').click();
  await recsLoaded;
  const panel = page.getByTestId('day-panel');
  await expect(panel.getByTestId('day-item').first()).toBeVisible();
  expect(await panel.innerText()).not.toMatch(EMOJI);
  await page.getByTestId('modal-close').click();

  await page.getByTestId('view-list').click();
  const list = page.getByTestId('list-view');
  await expect(list.getByTestId('list-item').first()).toBeVisible();
  expect(await list.innerText()).not.toMatch(EMOJI);
});

test('view switch is a radiogroup', async ({ page }) => {
  await seedNational(page);
  await page.goto('/calendar');
  const group = page.getByRole('radiogroup');
  await expect(group).toBeVisible();
  await expect(group.getByRole('radio')).toHaveCount(2);
  await expect(page.getByTestId('view-month')).toHaveAttribute('aria-checked', 'true');
  await page.getByTestId('view-list').click();
  await expect(page.getByTestId('view-list')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('list-view')).toBeVisible();
});

test('empty calendar shows no emoji and links home', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/calendar');
  const empty = page.getByTestId('calendar-empty');
  await expect(empty).toBeVisible();
  expect(await empty.innerText()).not.toMatch(EMOJI);
  expect(await empty.innerHTML()).not.toMatch(EMOJI);
  await expect(page.getByTestId('calendar-empty-cta')).toHaveAttribute('href', '/#plan');
  await ctx.close();
});
