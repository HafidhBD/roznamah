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
  await expect(page.getByTestId('brand')).toHaveText('رَزنامة');
  await expect(page.getByText('من ويفز').first()).toBeVisible();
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
