import { expect, test } from '@playwright/test';

for (const path of ['/', '/calendar', '/studio', '/privacy', '/admin/sign-in']) {
  test(`${path} runs under its content policy with nothing blocked`, async ({ page }) => {
    const blocked: string[] = [];
    page.on('console', (m) => {
      if (/content security policy/i.test(m.text())) blocked.push(m.text());
    });
    const res = await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(res!.headers()['x-powered-by']).toBeUndefined();
    expect(res!.headers()['permissions-policy']).toContain('camera=()');
    const policies = page.locator('meta[http-equiv="Content-Security-Policy"]');
    await expect(policies).toHaveCount(1);
    expect(blocked).toEqual([]);

    // Markup that got into the page cannot run code.
    const ran = await page.evaluate(async () => {
      const el = document.createElement('div');
      el.innerHTML = '<img src="data:," onerror="window.__xss = true">';
      document.body.append(el);
      await new Promise((r) => setTimeout(r, 300));
      return '__xss' in window;
    });
    expect(ran).toBe(false);
  });
}
