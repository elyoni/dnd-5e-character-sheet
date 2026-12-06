const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

test('Help popup can hide the reference guides', async ({ page }) => {
  await dismissOnboarding(page);
  await expect(page.locator('h2:has-text("On Your Turn")')).toBeVisible();
  await page.click('#mainMenuBtn');
  await page.click('button:has-text("Help")');
  await page.locator('.modal-box label:has-text("Show reference guides") input').uncheck();
  expect(await page.evaluate(() => showGuides)).toBe(false);
  await expect(page.locator('h2:has-text("On Your Turn")')).toHaveCount(0);
  await expect(page.locator('.modal-box')).toBeVisible();
});
