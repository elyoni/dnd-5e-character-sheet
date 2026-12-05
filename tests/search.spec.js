const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

test('search box filters panels/rows, unfolds matches, and clears', async ({ page }) => {
  await dismissOnboarding(page, { demo: true });
  const box = page.locator('#sheetSearch');
  await expect(box).toBeVisible();
  const total = await page.locator('#app .panel').count();

  await box.fill('stealth');
  const visible = await page.locator('#app .panel:not(.search-hidden)').count();
  expect(visible).toBeGreaterThan(0);
  expect(visible).toBeLessThan(total);
  await expect(page.locator('.skill-row:not(.search-hidden)')).toHaveCount(1);

  await box.fill('zzzznomatch');
  await expect(page.locator('#searchNone')).toBeVisible();

  await page.click('#searchClear');
  await expect(page.locator('#app .panel.search-hidden')).toHaveCount(0);
  await expect(page.locator('#searchNone')).toBeHidden();
});

test('search filters down to individual ability boxes', async ({ page }) => {
  await dismissOnboarding(page, { demo: true });
  await page.locator('#sheetSearch').fill('str');
  await expect(page.locator('.ability:not(.search-hidden)')).toHaveCount(1);
});

test('dropdown options that are not selected do not count as matches', async ({ page }) => {
  await dismissOnboarding(page, { demo: true });
  await page.locator('#sheetSearch').fill('str');
  await expect(page.locator('.combat-box:not(.search-hidden)')).toHaveCount(0);
});

test('on a phone the search box is one row tall, beside the language buttons', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await dismissOnboarding(page, { demo: true });
  const b = await page.locator('.sheet-search').boundingBox();
  const en = await page.locator('.lang-corner button:has-text("EN")').boundingBox();
  expect(b.height).toBeLessThan(60);
  expect(b.width).toBeGreaterThan(150);
  expect(Math.abs(b.y - en.y)).toBeLessThan(10); // same row as the language buttons
});

test('coin (i) popup explains conversion and shows total in gp', async ({ page }) => {
  await dismissOnboarding(page, { demo: true });
  await page.click('button[onclick="openCoinInfo()"]');
  const box = page.locator('#coinInfoBackdrop');
  await expect(box).toContainText('1 💠 PP');
  await expect(box).toContainText('1000');
  await expect(box).toContainText('15 🟡 GP'); // demo has 15 gp
  await box.locator('button:has-text("Done")').click();
  await expect(box).toHaveCount(0);
});
