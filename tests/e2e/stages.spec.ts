/** Moving between the four stages: the visitor always sees where they are, what is next, and their own work. */
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import postgres from 'postgres';

const tokens: string[] = [];
test.afterEach(async ({ context }) => remember(context));
async function remember(ctx: BrowserContext) {
  for (const c of await ctx.cookies()) if (c.name === 'rz_draft') tokens.push(c.value);
}
test.afterAll(async () => {
  if (!tokens.length || !process.env.DATABASE_URL) return;
  const sql = postgres(process.env.DATABASE_URL);
  await sql`delete from calendars where draft_token = any(${tokens})`;
  await sql.end();
});

/** Answers and asks for suggestions, which all go in the calendar; returns how many. */
async function plan(page: Page) {
  await page.goto('/');
  await page.getByTestId('sector-private').click();
  await page.getByTestId('chip-retail').click();
  await page.getByTestId('recommend-btn').click();
  await expect(page.getByTestId('rec-card').first()).toBeVisible();
  await expect(page.locator('[data-testid="rec-toggle"][aria-busy]')).toHaveCount(0);
  const n = Number(await page.getByTestId('plan-bar').getAttribute('data-count'));
  expect(n).toBeGreaterThan(1);
  return n;
}

for (const width of [390, 1440]) {
  const step = (page: Page, id: string) => page.getByTestId(width < 768 ? `bottom-nav-${id}` : `nav-${id}`);

  test(`the bar leads through every stage and back at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await plan(page);
    await expect(step(page, 'home')).toHaveAttribute('data-state', 'current');
    await expect(step(page, 'calendar')).toHaveAttribute('data-state', 'ahead');

    await page.getByTestId('plan-bar-link').click();
    await expect(page).toHaveURL(/\/calendar$/);
    await expect(step(page, 'home')).toHaveAttribute('data-state', 'done');
    await expect(step(page, 'calendar')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('header-start')).toHaveCount(0);

    await page.getByTestId('journey-next').click();
    await expect(page).toHaveURL(/\/studio$/);
    await expect(step(page, 'studio')).toHaveAttribute('aria-current', 'page');

    await step(page, 'download').click();
    await expect(page.getByTestId('download-dialog')).toBeVisible();
    await expect(step(page, 'download')).toHaveAttribute('aria-current', 'page');
    await page.goBack(); // a phone's Back closes the dialog, it does not leave the studio
    await expect(page.getByTestId('download-dialog')).toHaveCount(0);
    await expect(page).toHaveURL(/\/studio$/);

    await page.getByTestId('journey-back').click();
    await expect(page).toHaveURL(/\/calendar$/);
    await page.getByTestId('journey-back').click();
    await expect(page).toHaveURL(/\/#results$/);
    await expect(page.getByTestId('results')).toBeInViewport();
  });
}

test('the browser Back button shows the saved work, not the page as it first loaded', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const n = await plan(page);
  await page.getByTestId('plan-bar-link').click();
  await page.getByTestId('view-list').click();
  await page.getByTestId('list-remove').first().click();
  await expect(page.getByTestId('calendar-count')).toHaveAttribute('data-count', String(n - 1));
  await page.goBack();
  await expect(page.getByTestId('plan-bar')).toHaveAttribute('data-count', String(n - 1));
  await expect(page.getByTestId('sector-private')).toHaveAttribute('aria-pressed', 'true');

  await page.getByTestId('nav-studio').click();
  await page.getByTestId('org-name-ar').fill('جهة الرجوع');
  await expect(page.getByTestId('save-state')).toHaveAttribute('data-state', 'saved');
  await page.getByTestId('nav-calendar').click();
  await expect(page).toHaveURL(/\/calendar$/);
  await page.goBack();
  await expect(page.getByTestId('org-name-ar')).toHaveValue('جهة الرجوع');
});

test('closing the download dialog keeps the studio as it was, even mid-save', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await plan(page);
  await page.getByTestId('nav-studio').click();
  await page.getByTestId('org-name-ar').fill('جهة مستعجلة');
  await page.getByTestId('download').click();
  await expect(page.getByTestId('dl-org')).toHaveValue('جهة مستعجلة');
  await page.getByTestId('modal-close').click();
  await expect(page.getByTestId('download-dialog')).toHaveCount(0);
  await expect(page).toHaveURL(/\/studio$/);
  await expect(page.getByTestId('org-name-ar')).toHaveValue('جهة مستعجلة');

  await page.goto('/studio?download=1'); // the emailed page's «اطلب مرة أخرى»
  await expect(page.getByTestId('download-dialog')).toBeVisible();
  await page.getByTestId('modal-close').click();
  await expect(page.getByTestId('download-dialog')).toHaveCount(0);
  await expect(page).toHaveURL(/\/studio$/);
});

test('asking for suggestions takes the visitor to them; the calendar opens on a month that has some', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await plan(page);
  await expect
    .poll(() => page.locator('#results-title').evaluate((el) => Math.round(el.getBoundingClientRect().top)))
    .toBeLessThan(300);
  await page.getByTestId('plan-bar-link').click();
  await expect(page.locator('[data-testid^="strip-"][aria-current="true"]')).not.toContainText(/(^|\D)0$/);
  await expect(page.locator('[data-testid^="day-"]').getByTestId('pill')).not.toHaveCount(0);
});
