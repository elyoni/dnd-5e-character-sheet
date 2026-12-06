const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

const DAY = 86400000;

test.describe('backup reminder', () => {
  test('a fresh install is not nagged, and the ref timestamp is seeded', async ({ page }) => {
    await dismissOnboarding(page);
    await expect(page.locator('#backupBanner')).toHaveCount(0);
    const ref = await page.evaluate(() => backupRefTs);
    expect(ref).toBeGreaterThan(0);
  });

  test('appears after a week without a backup; "Remind me" hides it and resets the clock', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate((d) => { backupRefTs = Date.now() - 8 * d; render(); }, DAY);
    await expect(page.locator('#backupBanner')).toBeVisible();
    await page.locator('#backupBanner button:not(.primary)').click();
    await expect(page.locator('#backupBanner')).toHaveCount(0);
    const stored = await page.evaluate(async () => (await storageGet('dnd-backup-ref')).value);
    expect(Date.now() - parseInt(stored)).toBeLessThan(60000);
  });

  test('"Export now" opens the export modal', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate((d) => { backupRefTs = Date.now() - 8 * d; render(); }, DAY);
    await page.locator('#backupBanner button.primary').click();
    await expect(page.locator('.modal-box h3').first()).toContainText(/export/i);
  });

  test('downloading a JSON export clears the reminder', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate((d) => { backupRefTs = Date.now() - 8 * d; render(); }, DAY);
    const dl = page.waitForEvent('download');
    await page.evaluate(() => exportCharacter());
    await dl;
    await page.evaluate(() => render());
    await expect(page.locator('#backupBanner')).toHaveCount(0);
  });

  test('Help explains that data stays on the device', async ({ page }) => {
    await dismissOnboarding(page);
    await page.click('#mainMenuBtn');
    await page.locator('button:has-text("Help")').click();
    await expect(page.locator('.modal-box')).toContainText('no server and no account');
  });
});

test.describe('feedback link', () => {
  const ISSUES = 'https://github.com/elyoni/dnd-5e-character-sheet/issues';
  test('is reachable from the empty screen, the Help modal and the footer', async ({ page }) => {
    await page.goto('/dnd_character_sheet.html');
    await page.locator('.modal-backdrop button:has-text("OK")').click();
    await expect(page.locator(`a[href="${ISSUES}"]`)).toBeVisible();
    await page.locator('button:has-text("Load Demo Character")').click();
    await expect(page.locator(`.credit-footer a[href="${ISSUES}"]`)).toHaveCount(1);
    await page.click('#mainMenuBtn');
    await page.locator('button:has-text("Help")').click();
    await expect(page.locator(`.modal-box a[href="${ISSUES}"]`)).toBeVisible();
  });
});
