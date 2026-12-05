const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

test.describe('show English next to Hebrew labels', () => {
  test('adds English subtitles in Hebrew only when enabled, and persists', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate(() => switchLang('he'));
    await expect(page.locator('.en-sub')).toHaveCount(0);

    await page.evaluate(() => setShowEnglish(true));
    await expect(page.locator('.en-sub').first()).toBeVisible();
    await expect(page.locator('.en-sub', { hasText: 'Saving Throws' })).toHaveCount(1);

    await page.evaluate(() => switchLang('en'));
    await expect(page.locator('.en-sub')).toHaveCount(0);

    await page.waitForTimeout(100);
    await page.reload();
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => showEnglish)).toBe(true);
  });
});

test('top-bar button toggles it, only in Hebrew', async ({ page }) => {
  await dismissOnboarding(page);
  await expect(page.locator('.lang-corner button', { hasText: 'עב+EN' })).toHaveCount(0);
  await page.evaluate(() => switchLang('he'));
  await page.locator('.lang-corner button', { hasText: 'עב+EN' }).click();
  await expect(page.locator('.en-sub').first()).toBeVisible();
  await page.locator('.lang-corner button', { hasText: 'עב+EN' }).click();
  await expect(page.locator('.en-sub')).toHaveCount(0);
});
