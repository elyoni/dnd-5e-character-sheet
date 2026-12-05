const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

test.describe('show reference guides toggle', () => {
  test('unchecking it hides On Your Turn / If You\'re Attacked / How the numbers work, and it persists across reload', async ({ page }) => {
    await dismissOnboarding(page);

    const guideHeaders = page.locator('h2.ref-toggle', { hasText: /On Your Turn|If You're Attacked|How the numbers work/ });
    await expect(guideHeaders).toHaveCount(3);

    await page.evaluate(() => toggleIdentityLock());
    const toggle = page.locator('label', { hasText: 'Show reference guides' }).locator('input[type=checkbox]');
    await expect(toggle).toBeChecked();
    await toggle.uncheck();

    await expect(guideHeaders).toHaveCount(0);
    expect(await page.evaluate(() => showGuides)).toBe(false);

    await page.waitForTimeout(100);
    await page.reload();
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => showGuides)).toBe(false);
    await expect(guideHeaders).toHaveCount(0);

    await page.evaluate(() => setShowGuides(true));
    await expect(guideHeaders).toHaveCount(3);
  });
});
