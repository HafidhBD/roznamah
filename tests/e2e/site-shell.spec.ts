import { test, expect, type Page } from '@playwright/test';

async function setLang(page: Page, lang: 'ar' | 'en') {
  const current = await page.locator('html').getAttribute('lang');
  if (current !== lang) {
    await page.getByTestId('lang-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
  }
}

test('active nav item is marked', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.getByTestId('nav-home')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByTestId('nav-calendar')).not.toHaveAttribute('aria-current', 'page');
  await page.goto('/calendar');
  await expect(page.getByTestId('nav-calendar')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByTestId('nav-home')).not.toHaveAttribute('aria-current', 'page');
});

test('footer shows Waves logo and privacy link', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByTestId('site-footer');
  await expect(footer.getByTestId('footer-waves-logo')).toBeVisible();
  await expect(footer.getByTestId('footer-privacy')).toHaveAttribute('href', '/privacy');
  await expect(footer.getByTestId('footer-lang-toggle')).toBeVisible();
  await expect(page.getByTestId('header-start')).toHaveAttribute('href', '/#plan');
});

test('brand text is exact', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('brand')).toHaveText('تقويم ويفز السنوي');
});

test('no horizontal overflow at 360px on every public page in ar and en', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const lang of ['ar', 'en'] as const) {
    await page.goto('/');
    await setLang(page, lang);
    for (const path of ['/', '/calendar', '/studio', '/privacy']) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(w, `${lang} ${path}`).toBe(360);
    }
  }
});

test('the header keeps its edges on every page', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const edges: number[] = [];
  for (const path of ['/', '/calendar', '/studio', '/privacy']) {
    await page.goto(path);
    edges.push(await page.getByTestId('brand').evaluate((el) => Math.round(el.getBoundingClientRect().right)));
  }
  expect(new Set(edges).size).toBe(1);
  await ctx.close();
});

test('navigating jumps to the top instead of animating the scroll', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500);
  await page.getByTestId('nav-studio').click();
  await page.waitForURL('**/studio');
  await expect(page.getByTestId('preview')).toBeVisible();
  // Next 16 keeps a global smooth scroll during navigation unless <html data-scroll-behavior="smooth"> is set.
  const ys = await page.evaluate(async () => {
    const seen = new Set<number>();
    for (let i = 0; i < 10; i++) {
      seen.add(Math.round(scrollY));
      await new Promise((r) => requestAnimationFrame(r));
    }
    return [...seen];
  });
  expect(ys).toEqual([0]);
});

test('privacy marks a missing contact address instead of linking a made-up one', async ({ page }) => {
  // The dev and e2e env use a reserved example.com address, which counts as no address.
  await page.goto('/privacy');
  await expect(page.locator('a[href^="mailto:"][href*="example."]')).toHaveCount(0);
  await expect(page.getByTestId('privacy-email-unset')).toBeVisible();
});

test('an address the site does not have gets the site’s own page, in the visitor’s language', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res!.status()).toBe(404);
  await expect(page.getByTestId('not-found')).toContainText('تعذّر العثور على هذه الصفحة');
  await expect(page.getByTestId('nav-calendar').first()).toBeVisible();
  await page.getByTestId('not-found').getByRole('link').click();
  await expect(page.getByTestId('hero')).toBeVisible();
});

test('on a phone the two big hero columns stand in front of the ribbon, whole and in view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const cols = await page.getByTestId('hero-photo').evaluateAll((all) =>
    all.map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, width: r.width, z: Number(getComputedStyle(el).zIndex) };
    }),
  );
  const ribbon = await page.locator('.rz-hero__center').evaluate((el) => Number(getComputedStyle(el).zIndex));
  for (const c of [cols[0], cols[3]]) {
    expect(c.z).toBeGreaterThan(ribbon);
    expect(c.left).toBeGreaterThanOrEqual(0);
    expect(c.right).toBeLessThanOrEqual(390);
    expect(c.width).toBeGreaterThan(75);
  }
});
